/**
 * User Interface Functions
 * Handles UI interactions and configuration management
 */

/**
 * Test connection with provided credentials (used by config dialog)
 */
function testConnectionWithCredentials(userId, apiToken) {
  try {
    // Temporarily store credentials for testing
    const testOptions = {
      method: 'GET',
      headers: {
        'x-api-user': userId,
        'x-api-key': apiToken,
        'Content-Type': 'application/json'
      }
    };
    
    const response = UrlFetchApp.fetch('https://habitica.com/api/v3/user', testOptions);
    const responseCode = response.getResponseCode();
    
    if (responseCode === 200) {
      const userData = JSON.parse(response.getContentText());
      return {
        success: true,
        username: userData.data.profile.name,
        level: userData.data.stats.lvl
      };
    } else {
      return {
        success: false,
        error: `API request failed with code ${responseCode}`
      };
    }
    
  } catch (error) {
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Save configuration and setup spreadsheet
 */
function saveConfigurationAndSetup(userId, apiToken) {
  try {
    // Test connection first
    const testResult = testConnectionWithCredentials(userId, apiToken);
    if (!testResult.success) {
      return {
        success: false,
        error: `Connection test failed: ${testResult.error}`
      };
    }
    
    // Save credentials
    HabiticaAPI.setCredentials(userId, apiToken);
    
    // Setup initial spreadsheet structure
    setupInitialSpreadsheet();
    
    // Update configuration
    SheetManager.updateConfig('API_Configured', 'TRUE');
    SheetManager.updateConfig('Last_Collection', '');
    SheetManager.updateConfig('Total_Collections', '0');
    
    // Perform initial data collection
    const initialCollection = DataCollector.collectData();
    
    if (initialCollection.success) {
      // Generate initial report
      setTimeout(() => {
        try {
          ReportGenerator.generateReport();
        } catch (error) {
          Logger.log(`Initial report generation failed: ${error.toString()}`);
        }
      }, 1000);
      
      return {
        success: true,
        message: 'Configuration saved and initial data collected successfully'
      };
    } else {
      return {
        success: false,
        error: `Initial data collection failed: ${initialCollection.error}`
      };
    }
    
  } catch (error) {
    Logger.log(`Configuration setup failed: ${error.toString()}`);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Manual data collection trigger
 */
function collectData() {
  try {
    const result = DataCollector.collectData();
    
    if (result.success) {
      SpreadsheetApp.getUi().alert(
        'Data Collection Complete',
        `Successfully collected data at ${result.timestamp}\n\nChanges detected: ${result.changes.length}`,
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    } else {
      SpreadsheetApp.getUi().alert(
        'Data Collection Failed',
        `Error: ${result.error}`,
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    }
    
    return result;
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Data Collection Error',
      `Unexpected error: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    throw error;
  }
}

/**
 * Manual report generation
 */
function generateReport() {
  try {
    const report = ReportGenerator.generateReport();
    
    SpreadsheetApp.getUi().alert(
      'Report Generated',
      'Analytics report has been generated and dashboard updated.',
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    return report;
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Report Generation Failed',
      `Error: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    throw error;
  }
}

/**
 * Run predictions manually
 */
function runPredictions() {
  try {
    const predictions = PredictiveAnalytics.runPredictions(30);
    
    // Create summary for user
    const completionPredCount = Object.keys(predictions.completionPredictions).length;
    const streakPredCount = Object.keys(predictions.streakPredictions).length;
    const avgConfidence = Object.values(predictions.completionPredictions)
      .reduce((sum, pred) => sum + pred.confidence, 0) / completionPredCount;
    
    SpreadsheetApp.getUi().alert(
      'Predictions Generated',
      `Generated predictions for ${completionPredCount} tasks and ${streakPredCount} streaks.\n\nAverage confidence: ${Math.round(avgConfidence * 100)}%\n\nCheck the Predictions sheet for detailed results.`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    return predictions;
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Prediction Generation Failed',
      `Error: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    throw error;
  }
}

/**
 * Setup automated triggers
 */
function setupTriggers() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    // Check if API is configured
    const apiConfigured = SheetManager.getConfig('API_Configured');
    if (apiConfigured !== 'TRUE') {
      ui.alert(
        'Configuration Required',
        'Please configure your Habitica API credentials first.',
        ui.ButtonSet.OK
      );
      return;
    }
    
    // Ask user for confirmation and frequency
    const response = ui.alert(
      'Setup Automated Collection',
      'This will enable automatic data collection every 6 hours.\n\nDo you want to proceed?',
      ui.ButtonSet.YES_NO
    );
    
    if (response === ui.Button.YES) {
      const result = TriggerManager.setupTriggers();
      
      if (result.success) {
        ui.alert(
          'Automation Enabled',
          `${result.message}\n\nData will be collected automatically every 6 hours.\nDaily reports will be generated at 11 PM.\nWeekly analysis will run on Sundays at 8 AM.`,
          ui.ButtonSet.OK
        );
      } else {
        ui.alert(
          'Automation Setup Failed',
          `Error: ${result.error}`,
          ui.ButtonSet.OK
        );
      }
      
      return result;
    }
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Automation Setup Error',
      `Unexpected error: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
    throw error;
  }
}

/**
 * Show advanced configuration dialog
 */
function showAdvancedConfig() {
  const html = HtmlService.createHtmlOutputFromFile('AdvancedConfig')
    .setWidth(500)
    .setHeight(400);
  SpreadsheetApp.getUi().showModalDialog(html, 'Advanced Configuration');
}

/**
 * Get current configuration for advanced dialog
 */
function getCurrentConfig() {
  return {
    apiConfigured: SheetManager.getConfig('API_Configured') === 'TRUE',
    autoCollectionEnabled: SheetManager.getConfig('Auto_Collection_Enabled') === 'TRUE',
    collectionFrequency: SheetManager.getConfig('Collection_Frequency') || '6',
    dataRetentionDays: SheetManager.getConfig('Data_Retention_Days') || '730',
    predictionHorizonDays: SheetManager.getConfig('Prediction_Horizon_Days') || '30',
    lastCollection: SheetManager.getConfig('Last_Collection') || 'Never',
    totalCollections: SheetManager.getConfig('Total_Collections') || '0',
    timezone: SheetManager.getConfig('Timezone') || 'UTC'
  };
}

/**
 * Update advanced configuration
 */
function updateAdvancedConfig(config) {
  try {
    // Update configuration values
    SheetManager.updateConfig('Collection_Frequency', config.collectionFrequency);
    SheetManager.updateConfig('Data_Retention_Days', config.dataRetentionDays);
    SheetManager.updateConfig('Prediction_Horizon_Days', config.predictionHorizonDays);
    SheetManager.updateConfig('Timezone', config.timezone);
    
    // If frequency changed and automation is enabled, update triggers
    if (config.autoCollectionEnabled && config.collectionFrequency !== getCurrentConfig().collectionFrequency) {
      const result = TriggerManager.setupCustomSchedule(parseInt(config.collectionFrequency));
      
      if (!result.success) {
        return {
          success: false,
          error: `Failed to update trigger frequency: ${result.error}`
        };
      }
    }
    
    return {
      success: true,
      message: 'Configuration updated successfully'
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Show system status and health check
 */
function showSystemStatus() {
  try {
    const config = getCurrentConfig();
    const triggerStatus = TriggerManager.getTriggerStatus();
    const triggerHealth = TriggerManager.monitorTriggerHealth();
    
    let statusMessage = '📊 HABITICA ANALYTICS STATUS\n\n';
    
    // API Configuration
    statusMessage += `🔗 API Configuration: ${config.apiConfigured ? '✅ Configured' : '❌ Not Configured'}\n`;
    
    // Automation Status
    statusMessage += `🤖 Automation: ${config.autoCollectionEnabled ? '✅ Enabled' : '❌ Disabled'}\n`;
    
    if (config.autoCollectionEnabled) {
      statusMessage += `⏰ Collection Frequency: Every ${config.collectionFrequency} hours\n`;
      statusMessage += `📈 Health Status: ${triggerHealth.overallHealth}\n`;
    }
    
    // Data Status
    statusMessage += `\n📁 DATA STATUS\n`;
    statusMessage += `Last Collection: ${config.lastCollection === 'Never' ? 'Never' : new Date(config.lastCollection).toLocaleString()}\n`;
    statusMessage += `Total Collections: ${config.totalCollections}\n`;
    statusMessage += `Data Retention: ${config.dataRetentionDays} days\n`;
    
    // Issues and Recommendations
    if (triggerHealth.issues.length > 0) {
      statusMessage += `\n⚠️ ISSUES\n`;
      triggerHealth.issues.forEach(issue => {
        statusMessage += `• ${issue}\n`;
      });
    }
    
    if (triggerHealth.recommendations.length > 0) {
      statusMessage += `\n💡 RECOMMENDATIONS\n`;
      triggerHealth.recommendations.forEach(rec => {
        statusMessage += `• ${rec}\n`;
      });
    }
    
    SpreadsheetApp.getUi().alert(
      'System Status',
      statusMessage,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Status Check Error',
      `Error retrieving system status: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}

/**
 * Export data for backup or external analysis
 */
function exportData() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    const response = ui.alert(
      'Export Data',
      'This will create a downloadable backup of your analytics data.\n\nProceed with export?',
      ui.ButtonSet.YES_NO
    );
    
    if (response === ui.Button.YES) {
      // Create export sheet with anonymized data
      const exportSheet = SheetManager.getOrCreateSheet('Data_Export');
      exportSheet.clear();
      
      // Export summary statistics (no personal data)
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - (90 * 24 * 60 * 60 * 1000)); // 90 days
      
      const stats = StatisticalAnalysis.generateStats(startDate, endDate);
      
      // Create export data structure
      const exportData = [
        ['Export Generated', new Date().toISOString()],
        ['Period', `${startDate.toISOString()} to ${endDate.toISOString()}`],
        [''],
        ['SUMMARY STATISTICS'],
        ['Total Completions', stats.overview.totalCompletions],
        ['Average Daily Completions', stats.overview.averageCompletionsPerDay],
        ['Active Days', stats.overview.uniqueDaysActive],
        ['Habits Completed', stats.overview.taskBreakdown.habits],
        ['Dailies Completed', stats.overview.taskBreakdown.dailies],
        ['Todos Completed', stats.overview.taskBreakdown.todos],
        [''],
        ['PERFORMANCE METRICS'],
        ['7-Day Average', stats.performance.last7Days.averagePerDay],
        ['30-Day Average', stats.performance.last30Days.averagePerDay],
        ['Consistency Score', stats.performance.last7Days.consistency],
        [''],
        ['TRENDS'],
        ['Weekly Trend', stats.trends.weekly.trends.completions.direction],
        ['Best Day of Week', stats.trends.dayOfWeek.reduce((best, day) => 
          day.completions > (best.completions || 0) ? day : best, {}).day || 'N/A']
      ];
      
      exportSheet.getRange(1, 1, exportData.length, 2).setValues(exportData);
      
      ui.alert(
        'Export Complete',
        'Data has been exported to the "Data_Export" sheet.\n\nYou can download this sheet as CSV or Excel format using File > Download.',
        ui.ButtonSet.OK
      );
    }
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Export Error',
      `Export failed: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}

/**
 * Reset all data and configuration
 */
function resetSystem() {
  try {
    const ui = SpreadsheetApp.getUi();
    
    const response = ui.alert(
      '⚠️ RESET SYSTEM',
      'This will DELETE ALL collected data and reset configuration.\n\nThis action CANNOT be undone!\n\nAre you absolutely sure?',
      ui.ButtonSet.YES_NO
    );
    
    if (response === ui.Button.YES) {
      const confirmResponse = ui.alert(
        '⚠️ FINAL CONFIRMATION',
        'Last chance! This will permanently delete all your analytics data.\n\nType YES to confirm complete reset.',
        ui.ButtonSet.YES_NO
      );
      
      if (confirmResponse === ui.Button.YES) {
        // Disable all triggers
        TriggerManager.emergencyReset();
        
        // Clear all data sheets
        const sheetsToReset = ['Raw_Data', 'Changes_Log', 'Daily_Summaries', 'Weekly_Trends', 'Predictions'];
        sheetsToReset.forEach(sheetName => {
          const sheet = SheetManager.getSheet(sheetName);
          if (sheet) {
            sheet.clear();
          }
        });
        
        // Reset configuration
        const configSheet = SheetManager.getSheet('Config');
        if (configSheet) {
          configSheet.clear();
        }
        
        // Clear stored credentials
        PropertiesService.getUserProperties().deleteAll();
        
        // Recreate basic structure
        SheetManager.createDataSheets();
        
        ui.alert(
          'System Reset Complete',
          'All data and configuration has been reset.\n\nYou will need to reconfigure your API credentials to use the system.',
          ui.ButtonSet.OK
        );
      }
    }
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Reset Error',
      `Reset failed: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}

/**
 * Show help and documentation
 */
function showHelp() {
  const helpHtml = HtmlService.createHtmlOutputFromFile('HelpDialog')
    .setWidth(600)
    .setHeight(500);
  SpreadsheetApp.getUi().showModalDialog(helpHtml, 'Habitica Analytics Help');
}

/**
 * Send test notification email
 */
function sendTestNotification() {
  try {
    const userEmail = Session.getActiveUser().getEmail();
    if (!userEmail) {
      SpreadsheetApp.getUi().alert(
        'Email Not Available',
        'Unable to get your email address for sending test notification.',
        SpreadsheetApp.getUi().ButtonSet.OK
      );
      return;
    }
    
    const response = SpreadsheetApp.getUi().alert(
      'Send Test Email',
      `Send a test notification email to ${userEmail}?`,
      SpreadsheetApp.getUi().ButtonSet.YES_NO
    );
    
    if (response === SpreadsheetApp.getUi().Button.YES) {
      const testAchievement = {
        title: 'Test Notification',
        description: 'This is a test notification from your Habitica Analytics Dashboard',
        impact: 'medium'
      };
      
      NotificationManager.sendAchievementNotification(testAchievement);
      
      SpreadsheetApp.getUi().alert(
        'Test Email Sent',
        `Test notification sent to ${userEmail}.\n\nCheck your email (including spam folder) for the test message.`,
        SpreadsheetApp.getUi().ButtonSet.OK
      );
    }
    
  } catch (error) {
    SpreadsheetApp.getUi().alert(
      'Test Email Failed',
      `Failed to send test email: ${error.toString()}`,
      SpreadsheetApp.getUi().ButtonSet.OK
    );
  }
}