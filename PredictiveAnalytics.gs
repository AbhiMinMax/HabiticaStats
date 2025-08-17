/**
 * Predictive Analytics Module
 * Advanced prediction algorithms for Habitica behavior forecasting
 */

const PredictiveAnalytics = {
  
  /**
   * Main prediction orchestrator
   */
  runPredictions(timeHorizonDays = 30) {
    const predictions = {
      timestamp: new Date(),
      timeHorizon: timeHorizonDays,
      completionPredictions: this.predictCompletions(timeHorizonDays),
      streakPredictions: this.predictStreaks(timeHorizonDays),
      goalPredictions: this.predictGoalAchievement(timeHorizonDays),
      riskAssessments: this.assessRisks(timeHorizonDays),
      recommendations: this.generateRecommendations(timeHorizonDays)
    };
    
    // Store predictions for validation
    this.storePredictions(predictions);
    
    return predictions;
  },
  
  /**
   * Predict daily completion probabilities for each habit/daily
   */
  predictCompletions(timeHorizonDays) {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (90 * 24 * 60 * 60 * 1000)); // 90 days history
    
    const historicalData = DataStorage.getHistoricalData(startDate, endDate);
    const completionEvents = DataStorage.getCompletionEvents(startDate, endDate);
    
    const predictions = {};
    
    // Get unique tasks from recent data
    const tasks = this.getActiveTasks(historicalData);
    
    for (const task of tasks) {
      const taskEvents = completionEvents.filter(e => e.taskId === task.id);
      
      predictions[task.id] = {
        taskText: task.text,
        taskType: task.type,
        dailyPredictions: this.predictTaskCompletions(taskEvents, timeHorizonDays),
        overallProbability: this.calculateOverallProbability(taskEvents),
        confidence: this.calculatePredictionConfidence(taskEvents),
        trends: this.analyzeTrends(taskEvents)
      };
    }
    
    return predictions;
  },
  
  /**
   * Predict streak maintenance and growth
   */
  predictStreaks(timeHorizonDays) {
    const streakPredictions = {};
    
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (60 * 24 * 60 * 60 * 1000)); // 60 days history
    
    const historicalData = DataStorage.getHistoricalData(startDate, endDate);
    const completionEvents = DataStorage.getCompletionEvents(startDate, endDate);
    
    const dailyTasks = this.getDailyTasks(historicalData);
    
    for (const task of dailyTasks) {
      const taskEvents = completionEvents.filter(e => e.taskId === task.id && e.type === 'daily_completed');
      
      streakPredictions[task.id] = {
        taskText: task.text,
        currentStreak: task.streak || 0,
        streakMaintenance: this.predictStreakMaintenance(taskEvents, timeHorizonDays),
        streakGrowth: this.predictStreakGrowth(taskEvents, task.streak || 0, timeHorizonDays),
        breakRisk: this.calculateStreakBreakRisk(taskEvents, task.streak || 0),
        milestones: this.predictStreakMilestones(taskEvents, task.streak || 0, timeHorizonDays)
      };
    }
    
    return streakPredictions;
  },
  
  /**
   * Predict goal achievement timelines
   */
  predictGoalAchievement(timeHorizonDays) {
    const goals = this.defineGoals(); // User-defined or automatic goals
    const goalPredictions = {};
    
    for (const goal of goals) {
      goalPredictions[goal.id] = {
        goalDescription: goal.description,
        currentProgress: this.calculateGoalProgress(goal),
        predictedCompletion: this.predictGoalCompletion(goal, timeHorizonDays),
        probability: this.calculateGoalProbability(goal, timeHorizonDays),
        scenarios: this.generateGoalScenarios(goal, timeHorizonDays),
        recommendations: this.generateGoalRecommendations(goal)
      };
    }
    
    return goalPredictions;
  },
  
  /**
   * Assess various risks to habit maintenance
   */
  assessRisks(timeHorizonDays) {
    const risks = {
      burnoutRisk: this.calculateBurnoutRisk(),
      overcommitmentRisk: this.calculateOvercommitmentRisk(),
      motivationDeclineRisk: this.calculateMotivationDeclineRisk(),
      seasonalRisk: this.calculateSeasonalRisk(),
      specificTaskRisks: this.calculateTaskSpecificRisks()
    };
    
    risks.overallRiskScore = this.calculateOverallRisk(risks);
    risks.earlyWarnings = this.generateEarlyWarnings(risks);
    
    return risks;
  },
  
  /**
   * Generate personalized recommendations
   */
  generateRecommendations(timeHorizonDays) {
    const stats = StatisticalAnalysis.generateStats(
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      new Date()
    );
    
    const recommendations = {
      habitOptimization: this.generateHabitOptimizationRecommendations(stats),
      timingOptimization: this.generateTimingRecommendations(stats),
      difficultyAdjustments: this.generateDifficultyRecommendations(stats),
      newHabitSuggestions: this.generateNewHabitSuggestions(stats),
      breakRecommendations: this.generateBreakRecommendations(stats)
    };
    
    recommendations.prioritized = this.prioritizeRecommendations(recommendations);
    
    return recommendations;
  },
  
  // Core prediction algorithms
  
  /**
   * Predict task completions using multiple models
   */
  predictTaskCompletions(taskEvents, timeHorizonDays) {
    const dailyPredictions = [];
    
    for (let day = 1; day <= timeHorizonDays; day++) {
      const targetDate = new Date(Date.now() + day * 24 * 60 * 60 * 1000);
      
      const predictions = {
        date: targetDate,
        movingAverage: this.movingAveragePrediction(taskEvents, targetDate),
        linearRegression: this.linearRegressionPrediction(taskEvents, targetDate),
        seasonalModel: this.seasonalModelPrediction(taskEvents, targetDate),
        markovChain: this.markovChainPrediction(taskEvents, targetDate)
      };
      
      // Ensemble prediction (weighted average)
      predictions.ensemble = this.ensemblePrediction(predictions);
      predictions.confidence = this.calculateDayConfidence(predictions);
      
      dailyPredictions.push(predictions);
    }
    
    return dailyPredictions;
  },
  
  /**
   * Moving average prediction
   */
  movingAveragePrediction(events, targetDate) {
    const windowDays = 14;
    const windowStart = new Date(targetDate.getTime() - windowDays * 24 * 60 * 60 * 1000);
    
    const recentEvents = events.filter(e => e.timestamp >= windowStart && e.timestamp < targetDate);
    const dailyCompletions = {};
    
    recentEvents.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dailyCompletions[dateStr] = (dailyCompletions[dateStr] || 0) + 1;
    });
    
    const completionDays = Object.keys(dailyCompletions).length;
    const totalDays = windowDays;
    
    return completionDays / totalDays;
  },
  
  /**
   * Linear regression prediction
   */
  linearRegressionPrediction(events, targetDate) {
    if (events.length < 7) return 0.5; // Default for insufficient data
    
    // Create time series data (daily completion rates)
    const timeSeriesData = this.createTimeSeriesData(events, 30); // 30 days of data
    
    if (timeSeriesData.length < 7) return 0.5;
    
    // Calculate linear regression
    const regression = this.calculateLinearRegression(timeSeriesData);
    
    // Predict for target date
    const dayIndex = Math.floor((targetDate.getTime() - timeSeriesData[0].date.getTime()) / (24 * 60 * 60 * 1000));
    const prediction = regression.slope * dayIndex + regression.intercept;
    
    // Constrain to [0, 1]
    return Math.max(0, Math.min(1, prediction));
  },
  
  /**
   * Seasonal model prediction
   */
  seasonalModelPrediction(events, targetDate) {
    const dayOfWeek = targetDate.getDay();
    const hour = targetDate.getHours();
    
    // Calculate day of week probability
    const dayOfWeekProb = this.calculateDayOfWeekProbability(events, dayOfWeek);
    
    // Calculate time of day modifier
    const timeModifier = this.calculateTimeModifier(events, hour);
    
    return dayOfWeekProb * timeModifier;
  },
  
  /**
   * Markov chain prediction
   */
  markovChainPrediction(events, targetDate) {
    // Create state transition matrix based on completion patterns
    const states = this.createCompletionStates(events);
    const transitionMatrix = this.buildTransitionMatrix(states);
    
    // Get current state
    const currentState = this.getCurrentState(events, targetDate);
    
    // Predict next state
    return transitionMatrix[currentState] ? transitionMatrix[currentState].completed : 0.5;
  },
  
  /**
   * Ensemble prediction combining multiple models
   */
  ensemblePrediction(predictions) {
    const weights = {
      movingAverage: 0.3,
      linearRegression: 0.25,
      seasonalModel: 0.25,
      markovChain: 0.2
    };
    
    let ensemble = 0;
    let totalWeight = 0;
    
    for (const [model, weight] of Object.entries(weights)) {
      if (predictions[model] !== undefined && !isNaN(predictions[model])) {
        ensemble += predictions[model] * weight;
        totalWeight += weight;
      }
    }
    
    return totalWeight > 0 ? ensemble / totalWeight : 0.5;
  },
  
  /**
   * Predict streak maintenance probability
   */
  predictStreakMaintenance(events, timeHorizonDays) {
    const maintenanceProbabilities = [];
    
    for (let day = 1; day <= timeHorizonDays; day++) {
      const targetDate = new Date(Date.now() + day * 24 * 60 * 60 * 1000);
      const probability = this.calculateStreakMaintenanceProbability(events, targetDate, day);
      
      maintenanceProbabilities.push({
        day: day,
        date: targetDate,
        probability: probability,
        cumulativeProbability: day === 1 ? probability : 
          maintenanceProbabilities[day - 2].cumulativeProbability * probability
      });
    }
    
    return maintenanceProbabilities;
  },
  
  /**
   * Predict streak growth patterns
   */
  predictStreakGrowth(events, currentStreak, timeHorizonDays) {
    const growthScenarios = [];
    
    // Best case scenario (perfect completion)
    growthScenarios.push({
      scenario: 'best_case',
      finalStreak: currentStreak + timeHorizonDays,
      probability: Math.pow(0.9, timeHorizonDays) // Assuming 90% daily probability
    });
    
    // Realistic scenario (based on historical performance)
    const historicalCompletionRate = this.calculateHistoricalCompletionRate(events);
    const realisticFinalStreak = currentStreak + Math.floor(timeHorizonDays * historicalCompletionRate);
    growthScenarios.push({
      scenario: 'realistic',
      finalStreak: realisticFinalStreak,
      probability: 0.6 // Moderate confidence
    });
    
    // Conservative scenario
    const conservativeRate = historicalCompletionRate * 0.8;
    growthScenarios.push({
      scenario: 'conservative',
      finalStreak: currentStreak + Math.floor(timeHorizonDays * conservativeRate),
      probability: 0.8 // Higher confidence in conservative estimate
    });
    
    return growthScenarios;
  },
  
  // Risk calculation methods
  
  /**
   * Calculate burnout risk based on completion intensity
   */
  calculateBurnoutRisk() {
    const recentData = DataStorage.getCompletionEvents(
      new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      new Date()
    );
    
    const dailyCompletions = {};
    recentData.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      dailyCompletions[dateStr] = (dailyCompletions[dateStr] || 0) + 1;
    });
    
    const completionCounts = Object.values(dailyCompletions);
    const average = completionCounts.reduce((sum, val) => sum + val, 0) / completionCounts.length;
    const highIntensityDays = completionCounts.filter(count => count > average * 1.5).length;
    
    const burnoutRisk = (highIntensityDays / 14) * 100; // Percentage of high-intensity days
    
    return {
      riskLevel: burnoutRisk > 50 ? 'high' : burnoutRisk > 25 ? 'medium' : 'low',
      riskScore: burnoutRisk,
      recommendation: burnoutRisk > 50 ? 'Consider reducing daily task load' : 
                     burnoutRisk > 25 ? 'Monitor completion intensity' : 'Sustainable pace'
    };
  },
  
  /**
   * Calculate overcommitment risk
   */
  calculateOvercommitmentRisk() {
    const activeTasks = this.getActiveTasks();
    const completionEvents = DataStorage.getCompletionEvents(
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      new Date()
    );
    
    const activeTaskCount = activeTasks.length;
    const weeklyCompletions = completionEvents.length;
    const completionRate = weeklyCompletions / (activeTaskCount * 7);
    
    const overcommitmentRisk = activeTaskCount > 20 ? 'high' : 
                               activeTaskCount > 10 ? 'medium' : 'low';
    
    return {
      riskLevel: overcommitmentRisk,
      activeTaskCount: activeTaskCount,
      weeklyCompletionRate: completionRate,
      recommendation: completionRate < 0.6 ? 'Consider reducing number of active tasks' : 'Task load appears manageable'
    };
  },
  
  /**
   * Calculate motivation decline risk
   */
  calculateMotivationDeclineRisk() {
    const recentEvents = DataStorage.getCompletionEvents(
      new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
      new Date()
    );
    
    // Split into three 7-day periods
    const week1 = recentEvents.filter(e => (Date.now() - e.timestamp.getTime()) <= 7 * 24 * 60 * 60 * 1000);
    const week2 = recentEvents.filter(e => {
      const daysAgo = (Date.now() - e.timestamp.getTime()) / (24 * 60 * 60 * 1000);
      return daysAgo > 7 && daysAgo <= 14;
    });
    const week3 = recentEvents.filter(e => {
      const daysAgo = (Date.now() - e.timestamp.getTime()) / (24 * 60 * 60 * 1000);
      return daysAgo > 14 && daysAgo <= 21;
    });
    
    const trend = week1.length >= week2.length && week2.length >= week3.length ? 'stable' :
                  week1.length < week2.length && week2.length < week3.length ? 'declining' : 'mixed';
    
    const declineRate = week3.length > 0 ? (week3.length - week1.length) / week3.length : 0;
    
    return {
      trend: trend,
      declineRate: declineRate,
      riskLevel: trend === 'declining' && declineRate > 0.3 ? 'high' : 
                 trend === 'declining' ? 'medium' : 'low',
      recommendation: trend === 'declining' ? 'Consider motivation boosters or easier tasks' : 'Motivation appears stable'
    };
  },
  
  // Helper functions
  
  getActiveTasks(historicalData) {
    // Get the most recent snapshot to find active tasks
    const latestSnapshot = DataStorage.getLastSnapshot();
    if (!latestSnapshot) return [];
    
    return Object.values(latestSnapshot.tasks).filter(task => {
      // Consider a task active if it's not completed (for todos) or exists (for habits/dailies)
      return task.type !== 'todo' || !task.completed;
    });
  },
  
  getDailyTasks(historicalData) {
    const activeTasks = this.getActiveTasks(historicalData);
    return activeTasks.filter(task => task.type === 'daily');
  },
  
  calculateOverallProbability(events) {
    if (events.length === 0) return 0;
    
    const last30Days = events.filter(e => 
      (Date.now() - e.timestamp.getTime()) <= 30 * 24 * 60 * 60 * 1000
    );
    
    return last30Days.length / 30; // Completions per day
  },
  
  calculatePredictionConfidence(events) {
    // Confidence based on data quantity and consistency
    const dataPoints = events.length;
    const consistency = this.calculateConsistency(events);
    
    let confidence = 0;
    
    if (dataPoints >= 30) confidence += 0.4;
    else if (dataPoints >= 14) confidence += 0.3;
    else if (dataPoints >= 7) confidence += 0.2;
    else confidence += 0.1;
    
    confidence += consistency * 0.6;
    
    return Math.min(1, confidence);
  },
  
  calculateConsistency(events) {
    if (events.length < 7) return 0;
    
    // Calculate coefficient of variation in daily completions
    const dailyCompletions = this.getDailyCompletionCounts(events, 30);
    const values = Object.values(dailyCompletions);
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    const coefficientOfVariation = mean > 0 ? stdDev / mean : 1;
    
    // Convert to consistency score (inverse relationship)
    return Math.max(0, 1 - coefficientOfVariation);
  },
  
  getDailyCompletionCounts(events, days) {
    const completions = {};
    const endDate = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date(endDate.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toDateString();
      completions[dateStr] = 0;
    }
    
    events.forEach(event => {
      const dateStr = event.timestamp.toDateString();
      if (completions.hasOwnProperty(dateStr)) {
        completions[dateStr]++;
      }
    });
    
    return completions;
  },
  
  /**
   * Store predictions for later validation
   */
  storePredictions(predictions) {
    const sheet = SheetManager.getOrCreateSheet('Predictions');
    
    // Store summary of predictions for validation
    const row = [
      predictions.timestamp,
      'batch_prediction',
      predictions.timeHorizon,
      JSON.stringify({
        totalTasks: Object.keys(predictions.completionPredictions).length,
        averageConfidence: this.calculateAverageConfidence(predictions.completionPredictions),
        riskLevel: predictions.riskAssessments.overallRiskScore
      })
    ];
    
    sheet.appendRow(row);
  },
  
  calculateAverageConfidence(completionPredictions) {
    const confidences = Object.values(completionPredictions).map(p => p.confidence);
    return confidences.reduce((sum, val) => sum + val, 0) / confidences.length;
  },
  
  // Placeholder methods for complex features
  
  defineGoals() {
    // This would integrate with user-defined goals or create automatic goals
    return [
      {
        id: 'streak_milestone_30',
        description: 'Maintain any daily habit for 30 days',
        type: 'streak_milestone',
        target: 30
      }
    ];
  },
  
  calculateGoalProgress(goal) {
    // Implementation would depend on goal type
    return 0.5; // Placeholder
  },
  
  predictGoalCompletion(goal, timeHorizonDays) {
    // Implementation would depend on goal type and current progress
    return new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // Placeholder
  },
  
  calculateGoalProbability(goal, timeHorizonDays) {
    // Implementation would calculate probability of achieving goal within timeframe
    return 0.7; // Placeholder
  },
  
  generateGoalScenarios(goal, timeHorizonDays) {
    // Generate best/worst/realistic case scenarios for goal achievement
    return [];
  },
  
  generateGoalRecommendations(goal) {
    // Generate specific recommendations for achieving the goal
    return [];
  },
  
  generateHabitOptimizationRecommendations(stats) {
    return [];
  },
  
  generateTimingRecommendations(stats) {
    return [];
  },
  
  generateDifficultyRecommendations(stats) {
    return [];
  },
  
  generateNewHabitSuggestions(stats) {
    return [];
  },
  
  generateBreakRecommendations(stats) {
    return [];
  },
  
  prioritizeRecommendations(recommendations) {
    return [];
  }
};