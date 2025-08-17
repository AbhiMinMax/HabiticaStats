/**
 * Statistical Analysis Engine
 * Provides comprehensive statistical analysis of Habitica data
 */

const StatisticalAnalysis = {
  
  /**
   * Generate comprehensive statistics report
   */
  generateStats(startDate, endDate) {
    const historicalData = DataStorage.getHistoricalData(startDate, endDate);
    const completionEvents = DataStorage.getCompletionEvents(startDate, endDate);
    
    const stats = {
      overview: this.calculateOverviewStats(historicalData, completionEvents),
      trends: this.calculateTrends(historicalData, completionEvents),
      performance: this.calculatePerformanceMetrics(completionEvents),
      patterns: this.identifyPatterns(completionEvents),
      streaks: this.analyzeStreaks(historicalData),
      taskAnalysis: this.analyzeTaskPerformance(completionEvents)
    };
    
    return stats;
  },
  
  /**
   * Calculate overview statistics
   */
  calculateOverviewStats(historicalData, completionEvents) {
    const stats = {
      totalCompletions: completionEvents.length,
      uniqueDaysActive: new Set(completionEvents.map(e => e.timestamp.toDateString())).size,
      taskBreakdown: {
        habits: completionEvents.filter(e => e.type.includes('habit')).length,
        dailies: completionEvents.filter(e => e.type === 'daily_completed').length,
        todos: completionEvents.filter(e => e.type === 'todo_completed').length
      }
    };
    
    // Calculate completion rates
    const totalDays = Math.ceil((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24));
    stats.averageCompletionsPerDay = stats.totalCompletions / totalDays;
    stats.activeDayPercentage = (stats.uniqueDaysActive / totalDays) * 100;
    
    // Experience and gold analysis
    if (historicalData.user.length > 1) {
      const firstEntry = historicalData.user[0];
      const lastEntry = historicalData.user[historicalData.user.length - 1];
      
      stats.experienceGained = lastEntry.experience - firstEntry.experience;
      stats.goldGained = lastEntry.gold - firstEntry.gold;
      stats.levelUps = lastEntry.level - firstEntry.level;
    }
    
    return stats;
  },
  
  /**
   * Calculate trend analysis
   */
  calculateTrends(historicalData, completionEvents) {
    const trends = {
      weekly: this.calculateWeeklyTrends(completionEvents),
      monthly: this.calculateMonthlyTrends(completionEvents),
      dayOfWeek: this.calculateDayOfWeekTrends(completionEvents),
      timeOfDay: this.calculateTimeOfDayTrends(completionEvents)
    };
    
    return trends;
  },
  
  /**
   * Calculate weekly trends
   */
  calculateWeeklyTrends(completionEvents) {
    const weeklyData = {};
    
    completionEvents.forEach(event => {
      const weekStart = this.getWeekStart(event.timestamp);
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = {
          week: weekStart,
          completions: 0,
          habits: 0,
          dailies: 0,
          todos: 0
        };
      }
      
      weeklyData[weekKey].completions++;
      
      if (event.type.includes('habit')) weeklyData[weekKey].habits++;
      if (event.type === 'daily_completed') weeklyData[weekKey].dailies++;
      if (event.type === 'todo_completed') weeklyData[weekKey].todos++;
    });
    
    const weeks = Object.values(weeklyData).sort((a, b) => a.week - b.week);
    
    // Calculate trends (linear regression)
    const trends = {
      completions: this.calculateLinearTrend(weeks.map((w, i) => [i, w.completions])),
      habits: this.calculateLinearTrend(weeks.map((w, i) => [i, w.habits])),
      dailies: this.calculateLinearTrend(weeks.map((w, i) => [i, w.dailies])),
      todos: this.calculateLinearTrend(weeks.map((w, i) => [i, w.todos]))
    };
    
    return { weeklyData: weeks, trends };
  },
  
  /**
   * Calculate monthly trends
   */
  calculateMonthlyTrends(completionEvents) {
    const monthlyData = {};
    
    completionEvents.forEach(event => {
      const monthKey = `${event.timestamp.getFullYear()}-${String(event.timestamp.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthKey,
          completions: 0,
          habits: 0,
          dailies: 0,
          todos: 0
        };
      }
      
      monthlyData[monthKey].completions++;
      
      if (event.type.includes('habit')) monthlyData[monthKey].habits++;
      if (event.type === 'daily_completed') monthlyData[monthKey].dailies++;
      if (event.type === 'todo_completed') monthlyData[monthKey].todos++;
    });
    
    return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
  },
  
  /**
   * Calculate day of week patterns
   */
  calculateDayOfWeekTrends(completionEvents) {
    const dayData = {
      0: { day: 'Sunday', completions: 0 },
      1: { day: 'Monday', completions: 0 },
      2: { day: 'Tuesday', completions: 0 },
      3: { day: 'Wednesday', completions: 0 },
      4: { day: 'Thursday', completions: 0 },
      5: { day: 'Friday', completions: 0 },
      6: { day: 'Saturday', completions: 0 }
    };
    
    completionEvents.forEach(event => {
      const dayOfWeek = event.timestamp.getDay();
      dayData[dayOfWeek].completions++;
    });
    
    return Object.values(dayData);
  },
  
  /**
   * Calculate time of day patterns
   */
  calculateTimeOfDayTrends(completionEvents) {
    const hourData = {};
    
    for (let i = 0; i < 24; i++) {
      hourData[i] = { hour: i, completions: 0 };
    }
    
    completionEvents.forEach(event => {
      const hour = event.timestamp.getHours();
      hourData[hour].completions++;
    });
    
    return Object.values(hourData);
  },
  
  /**
   * Calculate performance metrics
   */
  calculatePerformanceMetrics(completionEvents) {
    const last30Days = completionEvents.filter(e => 
      (new Date() - e.timestamp) <= (30 * 24 * 60 * 60 * 1000)
    );
    
    const last7Days = completionEvents.filter(e => 
      (new Date() - e.timestamp) <= (7 * 24 * 60 * 60 * 1000)
    );
    
    return {
      last7Days: {
        totalCompletions: last7Days.length,
        averagePerDay: last7Days.length / 7,
        bestDay: this.findBestDay(last7Days),
        consistency: this.calculateConsistency(last7Days)
      },
      last30Days: {
        totalCompletions: last30Days.length,
        averagePerDay: last30Days.length / 30,
        weeklyAverage: last30Days.length / 4.3,
        momentum: this.calculateMomentum(last30Days)
      }
    };
  },
  
  /**
   * Identify behavioral patterns
   */
  identifyPatterns(completionEvents) {
    return {
      completionClusters: this.findCompletionClusters(completionEvents),
      seasonalPatterns: this.detectSeasonalPatterns(completionEvents),
      motivationCycles: this.detectMotivationCycles(completionEvents),
      procrastinationPatterns: this.detectProcrastinationPatterns(completionEvents)
    };
  },
  
  /**
   * Analyze streak performance
   */
  analyzeStreaks(historicalData) {
    const streakAnalysis = {
      currentStreaks: this.getCurrentStreaks(historicalData),
      longestStreaks: this.findLongestStreaks(historicalData),
      streakBreakPatterns: this.analyzeStreakBreaks(historicalData),
      averageStreakLength: this.calculateAverageStreakLength(historicalData)
    };
    
    return streakAnalysis;
  },
  
  /**
   * Analyze individual task performance
   */
  analyzeTaskPerformance(completionEvents) {
    const taskStats = {};
    
    completionEvents.forEach(event => {
      if (!taskStats[event.taskId]) {
        taskStats[event.taskId] = {
          taskText: event.taskText,
          taskType: event.type.split('_')[0],
          completions: 0,
          lastCompleted: null,
          averageInterval: 0,
          consistency: 0
        };
      }
      
      taskStats[event.taskId].completions++;
      taskStats[event.taskId].lastCompleted = event.timestamp;
    });
    
    // Calculate intervals and consistency for each task
    Object.values(taskStats).forEach(task => {
      const taskEvents = completionEvents.filter(e => e.taskId === task.taskId);
      task.averageInterval = this.calculateAverageInterval(taskEvents);
      task.consistency = this.calculateTaskConsistency(taskEvents);
    });
    
    // Sort by performance metrics
    const sortedTasks = Object.values(taskStats).sort((a, b) => b.completions - a.completions);
    
    return {
      topPerformingTasks: sortedTasks.slice(0, 10),
      strugglingTasks: sortedTasks.filter(t => t.consistency < 0.3),
      mostConsistentTasks: sortedTasks.filter(t => t.consistency > 0.8).slice(0, 5)
    };
  },
  
  // Helper functions
  
  getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  },
  
  calculateLinearTrend(data) {
    if (data.length < 2) return { slope: 0, direction: 'stable' };
    
    const n = data.length;
    const sumX = data.reduce((sum, point) => sum + point[0], 0);
    const sumY = data.reduce((sum, point) => sum + point[1], 0);
    const sumXY = data.reduce((sum, point) => sum + point[0] * point[1], 0);
    const sumXX = data.reduce((sum, point) => sum + point[0] * point[0], 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    
    let direction = 'stable';
    if (slope > 0.1) direction = 'increasing';
    if (slope < -0.1) direction = 'decreasing';
    
    return { slope, direction };
  },
  
  findBestDay(events) {
    const dayCompletions = {};
    
    events.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dayCompletions[dateStr] = (dayCompletions[dateStr] || 0) + 1;
    });
    
    const bestDay = Object.entries(dayCompletions).reduce((best, [date, count]) => 
      count > (best[1] || 0) ? [date, count] : best
    , ['', 0]);
    
    return { date: bestDay[0], completions: bestDay[1] };
  },
  
  calculateConsistency(events) {
    if (events.length === 0) return 0;
    
    const dailyCompletions = {};
    events.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dailyCompletions[dateStr] = (dailyCompletions[dateStr] || 0) + 1;
    });
    
    const days = Object.keys(dailyCompletions).length;
    const totalDays = 7; // Last 7 days
    
    return days / totalDays;
  },
  
  calculateMomentum(events) {
    if (events.length < 14) return 0;
    
    const recent = events.slice(-7);
    const previous = events.slice(-14, -7);
    
    const recentAvg = recent.length / 7;
    const previousAvg = previous.length / 7;
    
    return previousAvg === 0 ? 1 : recentAvg / previousAvg;
  },
  
  findCompletionClusters(events) {
    // Implementation for identifying when completions tend to happen together
    const clusters = {};
    
    events.forEach(event => {
      const hour = event.timestamp.getHours();
      const timeSlot = Math.floor(hour / 3); // 3-hour slots
      
      if (!clusters[timeSlot]) {
        clusters[timeSlot] = {
          timeRange: `${timeSlot * 3}:00 - ${(timeSlot * 3) + 3}:00`,
          completions: 0
        };
      }
      
      clusters[timeSlot].completions++;
    });
    
    return Object.values(clusters).sort((a, b) => b.completions - a.completions);
  },
  
  detectSeasonalPatterns(events) {
    // Simple seasonal detection based on months
    const seasonalData = {
      spring: events.filter(e => [2, 3, 4].includes(e.timestamp.getMonth())).length,
      summer: events.filter(e => [5, 6, 7].includes(e.timestamp.getMonth())).length,
      fall: events.filter(e => [8, 9, 10].includes(e.timestamp.getMonth())).length,
      winter: events.filter(e => [11, 0, 1].includes(e.timestamp.getMonth())).length
    };
    
    return seasonalData;
  },
  
  detectMotivationCycles(events) {
    // Analyze completion patterns to identify motivation cycles
    const dailyCompletions = {};
    
    events.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dailyCompletions[dateStr] = (dailyCompletions[dateStr] || 0) + 1;
    });
    
    const completionValues = Object.values(dailyCompletions);
    const average = completionValues.reduce((sum, val) => sum + val, 0) / completionValues.length;
    
    let highDays = 0;
    let lowDays = 0;
    
    completionValues.forEach(val => {
      if (val > average * 1.2) highDays++;
      if (val < average * 0.8) lowDays++;
    });
    
    return {
      average,
      highMotivationDays: highDays,
      lowMotivationDays: lowDays,
      cyclicity: this.calculateCyclicity(completionValues)
    };
  },
  
  detectProcrastinationPatterns(events) {
    // Look for patterns in task completion timing
    const hourlyDistribution = new Array(24).fill(0);
    
    events.forEach(event => {
      hourlyDistribution[event.timestamp.getHours()]++;
    });
    
    const lateHours = hourlyDistribution.slice(20, 24).reduce((sum, val) => sum + val, 0);
    const totalCompletions = events.length;
    
    return {
      lateCompletionPercentage: (lateHours / totalCompletions) * 100,
      peakHour: hourlyDistribution.indexOf(Math.max(...hourlyDistribution)),
      distribution: hourlyDistribution
    };
  },
  
  getCurrentStreaks(historicalData) {
    // Implementation to find current streaks from historical data
    const currentStreaks = {};
    
    // This would analyze the latest snapshot data for current streak values
    // Implementation depends on how streak data is stored
    
    return currentStreaks;
  },
  
  findLongestStreaks(historicalData) {
    // Analyze historical data to find longest streaks achieved
    const longestStreaks = {};
    
    // Implementation would track streak progression over time
    
    return longestStreaks;
  },
  
  analyzeStreakBreaks(historicalData) {
    // Identify patterns in when streaks tend to break
    return {
      commonBreakDays: [],
      averageStreakLength: 0,
      recoveryTime: 0
    };
  },
  
  calculateAverageStreakLength(historicalData) {
    // Calculate average streak lengths across all dailies
    return 0;
  },
  
  calculateAverageInterval(events) {
    if (events.length < 2) return 0;
    
    const intervals = [];
    for (let i = 1; i < events.length; i++) {
      const interval = events[i].timestamp - events[i-1].timestamp;
      intervals.push(interval / (1000 * 60 * 60 * 24)); // Convert to days
    }
    
    return intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
  },
  
  calculateTaskConsistency(events) {
    if (events.length < 2) return 0;
    
    const intervals = [];
    for (let i = 1; i < events.length; i++) {
      const interval = events[i].timestamp - events[i-1].timestamp;
      intervals.push(interval / (1000 * 60 * 60 * 24));
    }
    
    const average = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / intervals.length;
    const standardDeviation = Math.sqrt(variance);
    
    // Consistency is inversely related to variability
    return 1 / (1 + standardDeviation / average);
  },
  
  calculateCyclicity(values) {
    // Simple cyclicity measure - could be enhanced with FFT or autocorrelation
    if (values.length < 7) return 0;
    
    let cyclicity = 0;
    const period = 7; // Weekly cycles
    
    for (let i = period; i < values.length; i++) {
      const correlation = values[i] * values[i - period];
      cyclicity += correlation;
    }
    
    return cyclicity / (values.length - period);
  }
};