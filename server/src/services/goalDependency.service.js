const Goal = require('../models/Goal.model');

/**
 * Checks if adding a dependency (potentialDependencyId) to a goal (goalId) would create a cycle.
 * A cycle exists if the dependency (or any of its dependencies transitively) depends on the goal.
 */
async function wouldIntroduceCycle(goalId, potentialDependencyId) {
  if (!goalId || !potentialDependencyId) return false;
  if (goalId.toString() === potentialDependencyId.toString()) return true;

  const visited = new Set();
  const queue = [potentialDependencyId.toString()];

  while (queue.length > 0) {
    const currentId = queue.shift();
    
    // If the path loops back to the goal itself, we have a cycle
    if (currentId === goalId.toString()) {
      return true;
    }

    if (!visited.has(currentId)) {
      visited.add(currentId);
      
      const currentGoal = await Goal.findById(currentId).select('dependsOn');
      if (currentGoal && currentGoal.dependsOn) {
        for (const depId of currentGoal.dependsOn) {
          queue.push(depId.toString());
        }
      }
    }
  }

  return false;
}

/**
 * Traverses dependencies to compute the effective blocker status dynamically.
 * Resolves from goalMap if provided, otherwise fetches from database.
 */
async function getEffectiveBlockingStatus(goalId, goalMap = null) {
  const fetchGoal = async (id) => {
    if (goalMap && goalMap.has(id.toString())) {
      return goalMap.get(id.toString());
    }
    return Goal.findById(id).select('title isBlocked blockReason dependsOn');
  };

  const rootGoal = await fetchGoal(goalId);
  if (!rootGoal) {
    return { state: 'healthy', blockedByGoalId: null, blockedByGoalTitle: null };
  }

  // 1. Direct block check
  if (rootGoal.isBlocked) {
    return {
      state: 'directly_blocked',
      blockedByGoalId: rootGoal._id,
      blockedByGoalTitle: rootGoal.title,
      reason: rootGoal.blockReason || 'Direct blocker flagged',
    };
  }

  // 2. Transitive dependency check (BFS)
  const visited = new Set();
  const queue = [];
  
  if (rootGoal.dependsOn) {
    for (const depId of rootGoal.dependsOn) {
      queue.push({ id: depId.toString(), depth: 1 });
    }
  }

  while (queue.length > 0) {
    const { id, depth } = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);

    const depGoal = await fetchGoal(id);
    if (!depGoal) continue;

    // If this dependency is directly or effectively blocked, it blocks our root goal
    if (depGoal.isBlocked) {
      return {
        state: 'indirectly_blocked',
        blockedByGoalId: depGoal._id,
        blockedByGoalTitle: depGoal.title,
        dependencyDepth: depth,
        reason: depGoal.blockReason || 'Blocked by upstream goal',
      };
    }

    // Queue upstream dependencies
    if (depGoal.dependsOn) {
      for (const upstreamId of depGoal.dependsOn) {
        queue.push({ id: upstreamId.toString(), depth: depth + 1 });
      }
    }
  }

  return { state: 'healthy', blockedByGoalId: null, blockedByGoalTitle: null };
}

/**
 * Returns a list of all downstream goals that are transitively impacted (depend on) this goal.
 */
async function getImpactedGoals(goalId) {
  const visited = new Set();
  const queue = [goalId.toString()];
  const impacted = [];

  while (queue.length > 0) {
    const currentId = queue.shift();
    
    // Find all goals that list currentId in their dependsOn array
    const dependents = await Goal.find({ dependsOn: currentId }).select('_id title employeeId');
    
    for (const dep of dependents) {
      const depIdStr = dep._id.toString();
      if (!visited.has(depIdStr)) {
        visited.add(depIdStr);
        impacted.push({
          id: dep._id,
          title: dep.title,
          employeeId: dep.employeeId,
        });
        queue.push(depIdStr);
      }
    }
  }

  return impacted;
}

module.exports = {
  wouldIntroduceCycle,
  getEffectiveBlockingStatus,
  getImpactedGoals,
};
