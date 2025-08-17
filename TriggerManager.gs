/**
 * Trigger Management Module
 * Handles automated scheduling and trigger management
 */

const TriggerManager = {
  
  /**
   * Setup automated data collection triggers
   */
  setupTriggers() {
    try {
      // Clear existing triggers first
      this.clearExistingTriggers();
      
      // Create data collection trigger (every 6 hours)
      const collectionTrigger = ScriptApp.newTrigger('collectData')
        .timeBased()
        .everyHours(6)
        .create();
      
      // Create daily report generation trigger (daily at 11 PM)
      const reportTrigger = ScriptApp.newTrigger('generateDailyReport')
        .timeBased()
        .everyDays(1)
        .atHour(23)
        .create();
      
      // Create weekly analysis trigger (Sundays at 8 AM)
      const weeklyTrigger = ScriptApp.newTrigger('generateWeeklyAnalysis')
        .timeBased()
        .onWeekDay(ScriptApp.WeekDay.SUNDAY)
        .atHour(8)
        .create();
      
      // Create notification check trigger (daily at 9 AM)
      const notificationTrigger = ScriptApp.newTrigger('checkNotifications')
        .timeBased()
        .everyDays(1)
        .atHour(9)
        .create();
      
      // Store trigger information
      this.storeTriggerInfo([
        { id: collectionTrigger.getUniqueId(), type: 'data_collection', frequency: 'every_6_hours' },
        { id: reportTrigger.getUniqueId(), type: 'daily_report', frequency: 'daily' },
        { id: weeklyTrigger.getUniqueId(), type: 'weekly_analysis', frequency: 'weekly' },
        { id: notificationTrigger.getUniqueId(), type: 'notification_check', frequency: 'daily' }
      ]);
      
      // Update configuration
      SheetManager.updateConfig('Auto_Collection_Enabled', 'TRUE');
      SheetManager.updateConfig('Collection_Frequency', '6');
      
      Logger.log('Automated triggers setup successfully');
      return { success: true, message: 'Automated collection enabled' };
      
    } catch (error) {
      Logger.log(`Trigger setup failed: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  },
  
  /**
   * Clear all existing triggers for this script
   */
  clearExistingTriggers() {
    const triggers = ScriptApp.getProjectTriggers();
    
    triggers.forEach(trigger => {
      const handlerFunction = trigger.getHandlerFunction();
      
      // Only delete triggers for our functions
      if (['collectData', 'generateDailyReport', 'generateWeeklyAnalysis', 'checkNotifications'].includes(handlerFunction)) {
        ScriptApp.deleteTrigger(trigger);
        Logger.log(`Deleted trigger for ${handlerFunction}`);
      }
    });
  },
  
  /**
   * Disable automated collection
   */
  disableAutomation() {
    try {
      this.clearExistingTriggers();
      
      SheetManager.updateConfig('Auto_Collection_Enabled', 'FALSE');
      this.clearTriggerInfo();
      
      Logger.log('Automated collection disabled');
      return { success: true, message: 'Automated collection disabled' };
      
    } catch (error) {
      Logger.log(`Failed to disable automation: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  },
  
  /**
   * Store trigger information for monitoring
   */
  storeTriggerInfo(triggers) {
    const sheet = SheetManager.getOrCreateSheet('Trigger_Info');
    
    // Clear existing data
    sheet.clear();
    
    // Set headers
    const headers = ['Trigger_ID', 'Type', 'Frequency', 'Created_At', 'Last_Execution', 'Status'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Add trigger information
    triggers.forEach(trigger => {
      const row = [
        trigger.id,
        trigger.type,
        trigger.frequency,
        new Date(),
        '', // Will be updated on execution
        'active'
      ];
      sheet.appendRow(row);
    });
  },
  
  /**
   * Clear trigger information
   */
  clearTriggerInfo() {
    const sheet = SheetManager.getSheet('Trigger_Info');
    if (sheet) {
      sheet.clear();
    }
  },
  
  /**
   * Update trigger execution status
   */
  updateTriggerExecution(triggerType, status, error = null) {
    const sheet = SheetManager.getSheet('Trigger_Info');
    if (!sheet) return;
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === triggerType) { // Type column
        sheet.getRange(i + 1, 5).setValue(new Date()); // Last_Execution
        sheet.getRange(i + 1, 6).setValue(status); // Status
        
        if (error) {
          sheet.getRange(i + 1, 7).setValue(error); // Error column
        }
        break;
      }
    }
  },
  
  /**
   * Get trigger status and health
   */
  getTriggerStatus() {
    const sheet = SheetManager.getSheet('Trigger_Info');
    if (!sheet || sheet.getLastRow() <= 1) {
      return { enabled: false, triggers: [] };
    }
    
    const data = sheet.getDataRange().getValues();
    const triggers = [];
    
    for (let i = 1; i < data.length; i++) {
      triggers.push({
        id: data[i][0],
        type: data[i][1],
        frequency: data[i][2],
        createdAt: data[i][3],
        lastExecution: data[i][4],
        status: data[i][5]
      });
    }
    
    return {
      enabled: SheetManager.getConfig('Auto_Collection_Enabled') === 'TRUE',
      triggers: triggers
    };
  },
  
  /**
   * Manual trigger for testing
   */
  testTriggers() {
    const results = {};
    
    // Test data collection
    try {
      const collectionResult = DataCollector.collectData();
      results.dataCollection = collectionResult.success ? 'success' : 'failed';
      results.dataCollectionDetails = collectionResult;
    } catch (error) {
      results.dataCollection = 'error';
      results.dataCollectionError = error.toString();
    }
    
    // Test report generation
    try {
      const reportResult = ReportGenerator.generateReport();
      results.reportGeneration = 'success';
    } catch (error) {
      results.reportGeneration = 'error';
      results.reportError = error.toString();
    }
    
    return results;
  },
  
  /**
   * Setup custom trigger schedule
   */
  setupCustomSchedule(frequencyHours) {
    try {
      // Validate frequency
      if (frequencyHours < 1 || frequencyHours > 24) {
        throw new Error('Frequency must be between 1 and 24 hours');
      }
      
      // Clear existing triggers
      this.clearExistingTriggers();
      
      // Create new trigger with custom frequency
      const collectionTrigger = ScriptApp.newTrigger('collectData')
        .timeBased()
        .everyHours(frequencyHours)
        .create();
      
      // Store trigger information
      this.storeTriggerInfo([
        { id: collectionTrigger.getUniqueId(), type: 'data_collection', frequency: `every_${frequencyHours}_hours` }
      ]);
      
      // Update configuration
      SheetManager.updateConfig('Auto_Collection_Enabled', 'TRUE');
      SheetManager.updateConfig('Collection_Frequency', frequencyHours.toString());
      
      Logger.log(`Custom trigger setup: every ${frequencyHours} hours`);
      return { success: true, message: `Collection scheduled every ${frequencyHours} hours` };
      
    } catch (error) {
      Logger.log(`Custom trigger setup failed: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  },
  
  /**
   * Monitor trigger health and performance
   */
  monitorTriggerHealth() {
    const triggerStatus = this.getTriggerStatus();
    const health = {
      overallHealth: 'healthy',
      issues: [],
      recommendations: []
    };
    
    if (!triggerStatus.enabled) {
      health.overallHealth = 'disabled';
      health.issues.push('Automation is disabled');
      health.recommendations.push('Enable automation for continuous data collection');
      return health;
    }
    
    // Check for recent execution failures
    const now = new Date();
    for (const trigger of triggerStatus.triggers) {
      if (trigger.lastExecution) {
        const lastExecution = new Date(trigger.lastExecution);
        const hoursSinceExecution = (now - lastExecution) / (1000 * 60 * 60);
        
        if (trigger.type === 'data_collection') {
          const expectedFrequency = parseInt(SheetManager.getConfig('Collection_Frequency')) || 6;
          
          if (hoursSinceExecution > expectedFrequency * 1.5) {
            health.overallHealth = 'warning';
            health.issues.push(`Data collection trigger hasn't run in ${Math.round(hoursSinceExecution)} hours`);
            health.recommendations.push('Check trigger configuration or manually run data collection');
          }
        }
        
        if (trigger.status === 'error') {
          health.overallHealth = 'unhealthy';
          health.issues.push(`${trigger.type} trigger has errors`);
          health.recommendations.push('Review error logs and reset triggers if needed');
        }
      }
    }
    
    return health;
  },
  
  /**
   * Emergency trigger reset
   */
  emergencyReset() {
    try {
      // Clear all triggers
      this.clearExistingTriggers();
      
      // Clear trigger info
      this.clearTriggerInfo();
      
      // Reset configuration
      SheetManager.updateConfig('Auto_Collection_Enabled', 'FALSE');
      SheetManager.updateConfig('Collection_Frequency', '6');
      
      Logger.log('Emergency trigger reset completed');
      return { success: true, message: 'All triggers cleared and reset' };
      
    } catch (error) {
      Logger.log(`Emergency reset failed: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  }
};

/**
 * Global trigger functions that are called by Google Apps Script triggers
 */

/**
 * Main data collection function called by triggers
 */
function collectData() {
  try {
    Logger.log('Automated data collection started');
    
    const result = DataCollector.collectData();
    
    if (result.success) {
      TriggerManager.updateTriggerExecution('data_collection', 'success');
      SheetManager.updateConfig('Last_Collection', new Date().toString());
      Logger.log('Automated data collection completed successfully');
    } else {
      TriggerManager.updateTriggerExecution('data_collection', 'error', result.error);
      Logger.log(`Automated data collection failed: ${result.error}`);
    }
    
    return result;
    
  } catch (error) {
    Logger.log(`Automated data collection error: ${error.toString()}`);
    TriggerManager.updateTriggerExecution('data_collection', 'error', error.toString());
    throw error;
  }
}

/**
 * Daily report generation called by triggers
 */
function generateDailyReport() {
  try {
    Logger.log('Automated daily report generation started');
    
    const report = ReportGenerator.generateReport();
    TriggerManager.updateTriggerExecution('daily_report', 'success');
    
    Logger.log('Automated daily report generated successfully');
    return report;
    
  } catch (error) {
    Logger.log(`Automated daily report generation failed: ${error.toString()}`);
    TriggerManager.updateTriggerExecution('daily_report', 'error', error.toString());
    throw error;
  }
}

/**
 * Weekly analysis generation called by triggers
 */
function generateWeeklyAnalysis() {
  try {
    Logger.log('Automated weekly analysis started');
    
    // Generate comprehensive weekly report
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - (7 * 24 * 60 * 60 * 1000));
    
    const weeklyStats = StatisticalAnalysis.generateStats(startDate, endDate);
    const predictions = PredictiveAnalytics.runPredictions(14); // 2-week predictions
    
    // Update weekly trends
    ReportGenerator.generateWeeklyTrends(startDate, endDate);
    
    TriggerManager.updateTriggerExecution('weekly_analysis', 'success');
    
    Logger.log('Automated weekly analysis completed successfully');
    return { weeklyStats, predictions };
    
  } catch (error) {
    Logger.log(`Automated weekly analysis failed: ${error.toString()}`);
    TriggerManager.updateTriggerExecution('weekly_analysis', 'error', error.toString());
    throw error;
  }
}

/**
 * Check and send notifications (called by triggers)
 */
function checkNotifications() {
  try {
    Logger.log('Automated notification check started');
    
    const result = NotificationManager.checkAndSendAlerts();
    TriggerManager.updateTriggerExecution('notification_check', 'success');
    
    Logger.log(`Notification check completed: ${result.alertsSent?.join(', ') || 'No alerts sent'}`);
    return result;
    
  } catch (error) {
    Logger.log(`Notification check failed: ${error.toString()}`);
    TriggerManager.updateTriggerExecution('notification_check', 'error', error.toString());
    throw error;
  }
}