/**
 * Habitica Analytics Dashboard - Main Entry Point
 * A comprehensive analytics and prediction system for Habitica users
 */

function onInstall() {
  onOpen();
}

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Habitica Analytics')
    .addItem('Setup API Configuration', 'showConfigDialog')
    .addSeparator()
    .addItem('Manual Data Collection', 'collectData')
    .addItem('Generate Report', 'generateReport')
    .addItem('Run Predictions', 'runPredictions')
    .addSeparator()
    .addItem('Setup Automated Collection', 'setupTriggers')
    .addItem('Advanced Configuration', 'showAdvancedConfig')
    .addSeparator()
    .addItem('System Status', 'showSystemStatus')
    .addItem('Export Data', 'exportData')
    .addItem('Send Test Email', 'sendTestNotification')
    .addSeparator()
    .addItem('Help & Documentation', 'showHelp')
    .addItem('Reset System', 'resetSystem')
    .addToUi();
}

function showConfigDialog() {
  const html = HtmlService.createHtmlOutputFromFile('ConfigDialog')
    .setWidth(400)
    .setHeight(300);
  SpreadsheetApp.getUi().showModalDialog(html, 'Habitica API Configuration');
}

function setupInitialSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  
  SheetManager.createDataSheets();
  
  Logger.log('Initial spreadsheet setup completed');
}

function testConnection() {
  try {
    const userData = HabiticaAPI.getUser();
    return {
      success: true,
      username: userData.data.profile.name,
      level: userData.data.stats.lvl
    };
  } catch (error) {
    return {
      success: false,
      error: error.toString()
    };
  }
}