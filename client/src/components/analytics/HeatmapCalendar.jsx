import { useMemo, useState } from 'react';
import { subYears, addDays, format, startOfWeek } from 'date-fns';

export const HeatmapCalendar = ({ data = [] }) => {
  const [hoveredCell, setHoveredCell] = useState(null);

  const { cells, monthLabels } = useMemo(() => {
    const today = new Date();
    const start = subYears(today, 1);
    const startOfRange = startOfWeek(start); // Align to start of the week (Sunday)
    
    const cells = [];
    const activityMap = new Map(data.map(item => [item.date, item.count]));
    
    // Total days to display to fill exactly 53 weeks
    const totalDays = 53 * 7;
    
    for (let i = 0; i < totalDays; i++) {
      const currentDate = addDays(startOfRange, i);
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      
      // If the date is outside the last 365 days range, mark as padding
      const isOutOfRange = currentDate < startOfRange || currentDate > today;
      const count = isOutOfRange ? 0 : (activityMap.get(dateStr) || 0);
      
      cells.push({
        isPadding: isOutOfRange,
        date: currentDate,
        dateStr,
        count
      });
    }

    // Generate month labels with their column index
    const monthLabels = [];
    let lastMonth = -1;
    for (let col = 0; col < 53; col++) {
      const cell = cells[col * 7]; // First day of the week
      if (cell && !cell.isPadding) {
        const currentMonth = cell.date.getMonth();
        if (currentMonth !== lastMonth) {
          lastMonth = currentMonth;
          monthLabels.push({
            label: format(cell.date, 'MMM'),
            colIndex: col
          });
        }
      }
    }

    return { cells, monthLabels };
  }, [data]);

  const getColorClass = (count, isPadding) => {
    if (isPadding) return 'bg-transparent';
    if (count === 0) return 'bg-gray-100 dark:bg-white/5 hover:border-gray-300 dark:hover:border-white/20';
    if (count <= 2) return 'bg-blue-100 dark:bg-purple-950/40 border border-blue-200 dark:border-purple-900/30';
    if (count <= 4) return 'bg-blue-300 dark:bg-purple-800/60';
    return 'bg-blue-600 dark:bg-purple-650';
  };

  const totalContributions = useMemo(() => {
    return data.reduce((sum, item) => sum + item.count, 0);
  }, [data]);

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Contribution Calendar</h3>
          <p className="text-[11px] text-gray-400">Activity and progress updates in the last 365 days</p>
        </div>
        <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          Total updates: <span className="text-primary">{totalContributions}</span>
        </div>
      </div>

      <div className="flex flex-col overflow-x-auto">
        <div className="min-w-[700px] select-none">
          {/* Months Header */}
          <div className="relative h-5 mb-1 text-[10px] font-semibold text-gray-400 dark:text-gray-500">
            {monthLabels.map((m, idx) => (
              <span
                key={idx}
                className="absolute"
                style={{ left: `calc(${m.colIndex} * (100% / 54) + 26px)` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Weekdays Labels */}
            <div className="flex flex-col justify-between text-[9px] font-bold text-gray-400 dark:text-gray-500 h-[84px] py-1 select-none">
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Heatmap Grid */}
            <div className="flex-1 relative">
              <div className="grid grid-flow-col grid-rows-7 gap-1 h-[84px]">
                {cells.map((cell, idx) => (
                  <div
                    key={idx}
                    className={`w-[10px] h-[10px] rounded-[2px] transition-all cursor-pointer ${getColorClass(
                      cell.count,
                      cell.isPadding
                    )}`}
                    onMouseEnter={() => !cell.isPadding && setHoveredCell(cell)}
                    onMouseLeave={() => setHoveredCell(null)}
                    title={cell.isPadding ? '' : `${cell.count} updates on ${format(cell.date, 'MMM d, yyyy')}`}
                  />
                ))}
              </div>

              {/* Hover Tooltip */}
              {hoveredCell && (
                <div
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-900 text-white text-[10px] py-1 px-2.5 rounded-lg shadow-lg z-10 pointer-events-none border border-white/10 flex flex-col items-center gap-0.5"
                  style={{
                    left: `calc(${(cells.indexOf(hoveredCell) / 7)} * (100% / 53))`,
                  }}
                >
                  <span className="font-bold">{hoveredCell.count} update{hoveredCell.count !== 1 ? 's' : ''}</span>
                  <span className="text-[9px] text-gray-400">{format(hoveredCell.date, 'MMM d, yyyy')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap Legend */}
      <div className="flex items-center justify-end gap-1.5 text-[10px] font-semibold text-gray-400 select-none pt-1">
        <span>Less</span>
        <div className="w-[10px] h-[10px] rounded-[2px] bg-gray-100 dark:bg-white/5" />
        <div className="w-[10px] h-[10px] rounded-[2px] bg-blue-100 dark:bg-purple-950/40 border border-blue-200 dark:border-purple-900/30" />
        <div className="w-[10px] h-[10px] rounded-[2px] bg-blue-300 dark:bg-purple-800/60" />
        <div className="w-[10px] h-[10px] rounded-[2px] bg-blue-600 dark:bg-purple-650" />
        <span>More</span>
      </div>
    </div>
  );
};

export default HeatmapCalendar;
