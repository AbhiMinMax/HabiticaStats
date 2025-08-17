/**
 * Report Generation Module
 * Creates comprehensive reports and summaries
 */

const ReportGenerator = {
  
  /**
   * Generate main analytics report
   */
  generateReport() {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (30 * 24 * 60 * 60 * 1000)); // 30 days
    
    try {
      const report = {
        metadata: {
          generatedAt: endDate,
          periodStart: startDate,
          periodEnd: endDate,
          periodDays: 30
        },
        statistics: StatisticalAnalysis.generateStats(startDate, endDate),
        predictions: PredictiveAnalytics.runPredictions(30),
        summary: this.generateExecutiveSummary(startDate, endDate)
      };
      
      this.updateDashboard(report);
      this.generateDailySummaries(startDate, endDate);
      this.generateWeeklyTrends(startDate, endDate);
      
      Logger.log('Report generation completed successfully');
      return report;
      
    } catch (error) {
      Logger.log(`Report generation failed: ${error.toString()}`);
      throw error;
    }
  },
  
  /**
   * Generate executive summary
   */
  generateExecutiveSummary(startDate, endDate) {
    const completionEvents = DataStorage.getCompletionEvents(startDate, endDate);
    const historicalData = DataStorage.getHistoricalData(startDate, endDate);
    
    const summary = {
      keyMetrics: this.calculateKeyMetrics(completionEvents, historicalData),
      achievements: this.identifyAchievements(completionEvents, historicalData),
      challenges: this.identifyChallenges(completionEvents, historicalData),
      recommendations: this.generateTopRecommendations(completionEvents, historicalData),
      outlook: this.generateOutlook(completionEvents, historicalData)
    };
    
    return summary;
  },
  
  /**
   * Calculate key metrics for summary
   */
  calculateKeyMetrics(completionEvents, historicalData) {
    const totalCompletions = completionEvents.length;
    const uniqueActiveDays = new Set(completionEvents.map(e => e.timestamp.toDateString())).size;
    const totalDays = 30;
    
    // Calculate completion rate trend
    const firstHalfEvents = completionEvents.filter(e => 
      (Date.now() - e.timestamp.getTime()) >= 15 * 24 * 60 * 60 * 1000
    );
    const secondHalfEvents = completionEvents.filter(e => 
      (Date.now() - e.timestamp.getTime()) < 15 * 24 * 60 * 60 * 1000
    );
    
    const trend = secondHalfEvents.length > firstHalfEvents.length ? 'improving' : 
                  secondHalfEvents.length < firstHalfEvents.length ? 'declining' : 'stable';
    
    return {
      totalCompletions,
      averageCompletionsPerDay: totalCompletions / totalDays,
      activeDays: uniqueActiveDays,
      activeDayPercentage: (uniqueActiveDays / totalDays) * 100,
      completionTrend: trend,
      trendStrength: Math.abs(secondHalfEvents.length - firstHalfEvents.length) / Math.max(1, firstHalfEvents.length)
    };
  },
  
  /**
   * Identify achievements and milestones
   */
  identifyAchievements(completionEvents, historicalData) {
    const achievements = [];
    
    // Perfect days (high completion count)
    const dailyCompletions = this.getDailyCompletionCounts(completionEvents);
    const perfectDays = Object.entries(dailyCompletions).filter(([date, count]) => count >= 5);
    
    if (perfectDays.length > 0) {
      achievements.push({
        type: 'perfect_days',
        title: `${perfectDays.length} Perfect Day${perfectDays.length > 1 ? 's' : ''}`,
        description: `Completed 5+ tasks on ${perfectDays.length} day${perfectDays.length > 1 ? 's' : ''}`,
        impact: 'high'
      });
    }
    
    // Consistency streaks
    const consecutiveDays = this.findConsecutiveActiveDays(completionEvents);
    if (consecutiveDays >= 7) {
      achievements.push({
        type: 'consistency_streak',
        title: `${consecutiveDays}-Day Activity Streak`,
        description: `Stayed active for ${consecutiveDays} consecutive days`,
        impact: 'high'
      });
    }
    
    // Category leadership
    const categoryStats = this.calculateCategoryStats(completionEvents);
    const topCategory = Object.entries(categoryStats).reduce((top, [category, count]) => 
      count > (top[1] || 0) ? [category, count] : top
    , ['', 0]);
    
    if (topCategory[1] >= 10) {
      achievements.push({
        type: 'category_focus',
        title: `${topCategory[0]} Champion`,
        description: `Completed ${topCategory[1]} ${topCategory[0]} tasks`,
        impact: 'medium'
      });
    }
    
    return achievements;
  },
  
  /**
   * Identify challenges and areas for improvement
   */
  identifyChallenges(completionEvents, historicalData) {
    const challenges = [];
    
    // Low activity days
    const dailyCompletions = this.getDailyCompletionCounts(completionEvents);
    const lowActivityDays = Object.values(dailyCompletions).filter(count => count === 0).length;
    
    if (lowActivityDays >= 5) {
      challenges.push({
        type: 'low_activity',
        title: 'Inactive Days',
        description: `${lowActivityDays} days with no task completions`,
        severity: 'medium',
        suggestion: 'Consider setting easier daily goals or reminder systems'
      });
    }
    
    // Inconsistent patterns
    const consistency = this.calculateOverallConsistency(completionEvents);
    if (consistency < 0.4) {
      challenges.push({
        type: 'inconsistency',
        title: 'Inconsistent Activity',
        description: 'Highly variable completion patterns detected',
        severity: 'medium',
        suggestion: 'Focus on building smaller, more sustainable habits'
      });
    }
    
    // Weekend drop-off
    const weekendActivity = this.calculateWeekendActivity(completionEvents);
    if (weekendActivity < 0.5) {
      challenges.push({
        type: 'weekend_dropoff',
        title: 'Weekend Inactivity',
        description: 'Significant decrease in weekend activity',
        severity: 'low',
        suggestion: 'Create weekend-specific routines or lighter task loads'
      });
    }
    
    return challenges;
  },
  
  /**
   * Generate top recommendations
   */
  generateTopRecommendations(completionEvents, historicalData) {
    const recommendations = [];
    
    // Time-based recommendations
    const timeAnalysis = this.analyzeOptimalTimes(completionEvents);
    if (timeAnalysis.bestHour) {
      recommendations.push({
        type: 'timing',
        priority: 'high',
        title: 'Optimize Your Schedule',
        description: `You're most productive around ${timeAnalysis.bestHour}:00. Schedule important tasks then.`,
        actionable: true
      });
    }
    
    // Difficulty recommendations
    const difficultyAnalysis = this.analyzeDifficultyPatterns(completionEvents);
    if (difficultyAnalysis.recommendation) {
      recommendations.push({
        type: 'difficulty',
        priority: 'medium',
        title: 'Adjust Task Difficulty',
        description: difficultyAnalysis.recommendation,
        actionable: true
      });
    }
    
    // Motivation recommendations
    const motivationPattern = this.analyzeMotivationPatterns(completionEvents);
    if (motivationPattern.suggestion) {
      recommendations.push({
        type: 'motivation',
        priority: 'medium',
        title: 'Boost Motivation',
        description: motivationPattern.suggestion,
        actionable: true
      });
    }
    
    return recommendations.slice(0, 3); // Top 3 recommendations
  },
  
  /**
   * Generate outlook for next period
   */
  generateOutlook(completionEvents, historicalData) {
    const predictions = PredictiveAnalytics.runPredictions(7);
    
    const outlook = {
      nextWeekPrediction: this.summarizeWeekPrediction(predictions),
      risks: this.summarizeRisks(predictions.riskAssessments),
      opportunities: this.identifyOpportunities(predictions),
      focusAreas: this.suggestFocusAreas(predictions)
    };
    
    return outlook;
  },
  
  /**
   * Update dashboard with latest data
   */
  updateDashboard(report) {
    const sheet = SheetManager.getSheet('Dashboard');
    if (!sheet) return;
    
    // Update current stats section
    this.updateCurrentStats(sheet, report);
    
    // Update recent activity
    this.updateRecentActivity(sheet, report);
    
    // Add charts if possible
    this.updateCharts(sheet, report);
    
    Logger.log('Dashboard updated successfully');
  },
  
  /**
   * Update current stats section
   */
  updateCurrentStats(sheet, report) {
    const stats = report.statistics.overview;
    
    // Update key metrics (assuming specific cell locations)
    try {
      sheet.getRange('B4').setValue(stats.totalCompletions || 0); // Total completions
      sheet.getRange('B5').setValue(stats.taskBreakdown.habits || 0); // Habits
      sheet.getRange('B6').setValue(stats.taskBreakdown.dailies || 0); // Dailies
      sheet.getRange('B7').setValue(stats.taskBreakdown.todos || 0); // Todos
      
      if (report.statistics.overview.experienceGained !== undefined) {
        sheet.getRange('B10').setValue(report.statistics.overview.experienceGained); // Experience
      }
      if (report.statistics.overview.goldGained !== undefined) {
        sheet.getRange('B11').setValue(Math.round(report.statistics.overview.goldGained)); // Gold
      }
      
      // Update last collection time
      sheet.getRange('B14').setValue(new Date());
      
    } catch (error) {
      Logger.log(`Error updating dashboard stats: ${error.toString()}`);
    }
  },
  
  /**
   * Update recent activity section
   */
  updateRecentActivity(sheet, report) {
    try {
      const recentActivity = report.statistics.performance.last7Days;
      
      // Update collection count
      SheetManager.updateConfig('Total_Collections', 
        (parseInt(SheetManager.getConfig('Total_Collections')) || 0) + 1
      );
      
      sheet.getRange('B15').setValue(SheetManager.getConfig('Total_Collections'));
      
    } catch (error) {
      Logger.log(`Error updating recent activity: ${error.toString()}`);
    }
  },
  
  /**
   * Generate daily summaries
   */
  generateDailySummaries(startDate, endDate) {
    const completionEvents = DataStorage.getCompletionEvents(startDate, endDate);
    const dailyData = {};
    
    // Group events by day
    completionEvents.forEach(event => {
      const dateStr = event.timestamp.toISOString().split('T')[0];
      
      if (!dailyData[dateStr]) {
        dailyData[dateStr] = {
          date: dateStr,
          totalCompletions: 0,
          habits: 0,
          dailies: 0,
          todos: 0,
          experienceGained: 0,
          goldGained: 0
        };
      }
      
      dailyData[dateStr].totalCompletions++;
      
      if (event.type.includes('habit')) dailyData[dateStr].habits++;
      if (event.type === 'daily_completed') dailyData[dateStr].dailies++;
      if (event.type === 'todo_completed') dailyData[dateStr].todos++;
      
      // Add experience and gold if available
      if (event.experienceGained) dailyData[dateStr].experienceGained += event.experienceGained;
      if (event.goldGained) dailyData[dateStr].goldGained += event.goldGained;
    });
    
    // Store daily summaries
    for (const summary of Object.values(dailyData)) {
      summary.averageTaskValue = summary.totalCompletions > 0 ? 
        (summary.experienceGained / summary.totalCompletions) : 0;
      summary.streakChanges = 0; // Would need more complex logic
      summary.detailedStats = {};
      
      DataStorage.storeDailySummary(new Date(summary.date), summary);
    }
  },
  
  /**
   * Generate weekly trends
   */
  generateWeeklyTrends(startDate, endDate) {
    const weeklyData = StatisticalAnalysis.calculateWeeklyTrends(
      DataStorage.getCompletionEvents(startDate, endDate)
    );
    
    const sheet = SheetManager.getOrCreateSheet('Weekly_Trends');
    
    // Clear existing data (keep headers)
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clear();
    }
    
    // Add weekly data
    weeklyData.weeklyData.forEach(week => {
      const weekEnd = new Date(week.week.getTime() + 6 * 24 * 60 * 60 * 1000);
      const performanceScore = (week.completions / 7) * 10; // Simple scoring
      
      const row = [
        week.week,
        weekEnd,
        week.completions / 7, // Avg daily completions
        week.completions,
        week.completions / 7, // Completion rate (simplified)
        0, // Experience per day (would need calculation)
        0, // Gold per day (would need calculation)
        0, // Longest streak (would need calculation)
        weeklyData.trends.habits.direction,
        weeklyData.trends.dailies.direction,
        performanceScore
      ];
      
      sheet.appendRow(row);
    });
  },
  
  // Helper methods
  
  getDailyCompletionCounts(events) {
    const dailyCompletions = {};
    
    events.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dailyCompletions[dateStr] = (dailyCompletions[dateStr] || 0) + 1;
    });
    
    return dailyCompletions;
  },
  
  findConsecutiveActiveDays(events) {
    const activeDays = new Set(events.map(e => e.timestamp.toDateString()));
    const sortedDays = Array.from(activeDays).sort();
    
    let maxConsecutive = 0;
    let currentConsecutive = 0;
    
    for (let i = 0; i < sortedDays.length; i++) {
      if (i === 0) {
        currentConsecutive = 1;
      } else {
        const currentDate = new Date(sortedDays[i]);
        const previousDate = new Date(sortedDays[i - 1]);
        const dayDiff = (currentDate - previousDate) / (1000 * 60 * 60 * 24);
        
        if (dayDiff === 1) {
          currentConsecutive++;
        } else {
          currentConsecutive = 1;
        }
      }
      
      maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
    }
    
    return maxConsecutive;
  },
  
  calculateCategoryStats(events) {
    const categoryStats = { habits: 0, dailies: 0, todos: 0 };
    
    events.forEach(event => {
      if (event.type.includes('habit')) categoryStats.habits++;
      if (event.type === 'daily_completed') categoryStats.dailies++;
      if (event.type === 'todo_completed') categoryStats.todos++;
    });
    
    return categoryStats;
  },
  
  calculateOverallConsistency(events) {
    const dailyCompletions = this.getDailyCompletionCounts(events);
    const values = Object.values(dailyCompletions);
    
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return mean > 0 ? 1 - (stdDev / mean) : 0;
  },
  
  calculateWeekendActivity(events) {
    const weekendEvents = events.filter(e => {
      const day = e.timestamp.getDay();
      return day === 0 || day === 6; // Sunday or Saturday
    });
    
    const weekdayEvents = events.filter(e => {
      const day = e.timestamp.getDay();
      return day >= 1 && day <= 5; // Monday to Friday
    });
    
    const weekendAvg = weekendEvents.length / 8; // Assuming 4 weekends in 30 days
    const weekdayAvg = weekdayEvents.length / 22; // Assuming 22 weekdays in 30 days
    
    return weekdayAvg > 0 ? weekendAvg / weekdayAvg : 0;
  },
  
  analyzeOptimalTimes(events) {
    const hourlyDistribution = new Array(24).fill(0);
    
    events.forEach(event => {
      hourlyDistribution[event.timestamp.getHours()]++;
    });
    
    const bestHour = hourlyDistribution.indexOf(Math.max(...hourlyDistribution));
    
    return {
      bestHour: bestHour,
      distribution: hourlyDistribution
    };
  },
  
  analyzeDifficultyPatterns(events) {
    // Simplified difficulty analysis
    const completionRate = events.length / 30; // Completions per day
    
    let recommendation = '';
    
    if (completionRate < 1) {
      recommendation = 'Consider reducing task difficulty or adding easier habits to build momentum';
    } else if (completionRate > 8) {
      recommendation = 'You might benefit from adding more challenging tasks to maintain growth';
    } else {
      recommendation = 'Current difficulty level appears well-balanced';
    }
    
    return { recommendation };
  },
  
  analyzeMotivationPatterns(events) {
    // Simple motivation analysis based on completion patterns
    const recentEvents = events.filter(e => 
      (Date.now() - e.timestamp.getTime()) <= 7 * 24 * 60 * 60 * 1000
    );
    
    const olderEvents = events.filter(e => {
      const daysAgo = (Date.now() - e.timestamp.getTime()) / (24 * 60 * 60 * 1000);
      return daysAgo > 7 && daysAgo <= 14;
    });
    
    let suggestion = '';
    
    if (recentEvents.length < olderEvents.length * 0.8) {
      suggestion = 'Recent activity has declined. Consider reviewing your goals or adding rewards';
    } else if (recentEvents.length > olderEvents.length * 1.2) {
      suggestion = 'Great momentum! Consider maintaining this pace and adding stretch goals';
    } else {
      suggestion = 'Motivation appears stable. Keep up the consistent effort';
    }
    
    return { suggestion };
  },
  
  summarizeWeekPrediction(predictions) {
    // Summarize the next week's predictions
    const totalTasks = Object.keys(predictions.completionPredictions).length;
    const avgConfidence = Object.values(predictions.completionPredictions)
      .reduce((sum, pred) => sum + pred.confidence, 0) / totalTasks;
    
    return {
      totalTasks,
      averageConfidence: avgConfidence,
      outlook: avgConfidence > 0.7 ? 'positive' : avgConfidence > 0.5 ? 'moderate' : 'challenging'
    };
  },
  
  summarizeRisks(riskAssessments) {
    const highRisks = [];
    
    if (riskAssessments.burnoutRisk.riskLevel === 'high') {
      highRisks.push('burnout');
    }
    if (riskAssessments.overcommitmentRisk.riskLevel === 'high') {
      highRisks.push('overcommitment');
    }
    if (riskAssessments.motivationDeclineRisk.riskLevel === 'high') {
      highRisks.push('motivation decline');
    }
    
    return highRisks;
  },
  
  identifyOpportunities(predictions) {
    // Identify opportunities based on predictions
    return [
      'Consider adding a new habit during your peak performance hours',
      'Your consistency is improving - this might be a good time to increase difficulty',
      'Weekend performance could be optimized with specific routines'
    ];
  },
  
  suggestFocusAreas(predictions) {
    // Suggest areas to focus on
    return [
      'Maintain current habits while they\'re performing well',
      'Address any declining trends early',
      'Prepare for predicted challenging periods'
    ];
  },
  
  updateCharts(sheet, report) {
    try {
      // Clear existing charts
      const charts = sheet.getCharts();
      charts.forEach(chart => sheet.removeChart(chart));
      
      // Create completion trend chart
      this.createCompletionTrendChart(sheet, report);
      
      // Create day-of-week performance chart
      this.createDayOfWeekChart(sheet, report);
      
      // Create prediction confidence chart
      this.createPredictionChart(sheet, report);
      
      Logger.log('Charts updated successfully');
    } catch (error) {
      Logger.log(`Chart update failed: ${error.toString()}`);
    }
  },
  
  /**
   * Create completion trend chart
   */
  createCompletionTrendChart(sheet, report) {
    try {
      // Get trend data from weekly analysis
      const trendData = report.statistics.trends.weekly.weeklyData;
      if (!trendData || trendData.length < 2) return;
      
      // Create data range for chart
      const dataRange = sheet.getRange('H3:K' + (3 + trendData.length));
      
      // Prepare chart data
      const chartData = [['Week', 'Total Completions', 'Habits', 'Dailies']];
      trendData.forEach(week => {
        chartData.push([
          week.week.toLocaleDateString(),
          week.completions,
          week.habits,
          week.dailies
        ]);
      });
      
      // Set data
      sheet.getRange(3, 8, chartData.length, 4).setValues(chartData);
      
      // Create chart
      const chart = sheet.newChart()
        .setChartType(Charts.ChartType.LINE)
        .addRange(dataRange)
        .setPosition(3, 3, 10, 10)
        .setOption('title', 'Weekly Completion Trends')
        .setOption('width', 400)
        .setOption('height', 250)
        .setOption('legend', {position: 'bottom'})
        .build();
      
      sheet.insertChart(chart);
      
    } catch (error) {
      Logger.log(`Trend chart creation failed: ${error.toString()}`);
    }
  },
  
  /**
   * Create day of week performance chart
   */
  createDayOfWeekChart(sheet, report) {
    try {
      const dayData = report.statistics.trends.dayOfWeek;
      if (!dayData || dayData.length === 0) return;
      
      // Prepare chart data
      const chartData = [['Day', 'Completions']];
      dayData.forEach(day => {
        chartData.push([day.day, day.completions]);
      });
      
      // Set data
      const dataRange = sheet.getRange(3, 13, chartData.length, 2);
      dataRange.setValues(chartData);
      
      // Create chart
      const chart = sheet.newChart()
        .setChartType(Charts.ChartType.COLUMN)
        .addRange(dataRange)
        .setPosition(12, 3, 10, 10)
        .setOption('title', 'Completions by Day of Week')
        .setOption('width', 350)
        .setOption('height', 250)
        .setOption('legend', {position: 'none'})
        .build();
      
      sheet.insertChart(chart);
      
    } catch (error) {
      Logger.log(`Day of week chart creation failed: ${error.toString()}`);
    }
  },
  
  /**
   * Create prediction confidence chart
   */
  createPredictionChart(sheet, report) {
    try {
      const predictions = report.predictions.completionPredictions;
      if (!predictions || Object.keys(predictions).length === 0) return;
      
      // Get top 10 tasks by confidence
      const taskPredictions = Object.values(predictions)
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 10);
      
      // Prepare chart data
      const chartData = [['Task', 'Confidence', 'Probability']];
      taskPredictions.forEach(pred => {
        const taskName = pred.taskText.length > 20 ? 
          pred.taskText.substring(0, 20) + '...' : pred.taskText;
        chartData.push([
          taskName,
          Math.round(pred.confidence * 100),
          Math.round(pred.overallProbability * 100)
        ]);
      });
      
      // Set data
      const dataRange = sheet.getRange(3, 16, chartData.length, 3);
      dataRange.setValues(chartData);
      
      // Create chart
      const chart = sheet.newChart()
        .setChartType(Charts.ChartType.BAR)
        .addRange(dataRange)
        .setPosition(21, 3, 10, 10)
        .setOption('title', 'Top Tasks - Prediction Confidence')
        .setOption('width', 400)
        .setOption('height', 300)
        .setOption('legend', {position: 'bottom'})
        .build();
      
      sheet.insertChart(chart);
      
    } catch (error) {
      Logger.log(`Prediction chart creation failed: ${error.toString()}`);
    }
  }
};