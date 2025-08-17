/**
 * Sheet Management Module
 * Handles creation and management of Google Sheets structure
 */

const SheetManager = {
  
  /**
   * Create all necessary data sheets
   */
  createDataSheets() {
    this.createRawDataSheet();
    this.createChangesLogSheet();
    this.createDailySummariesSheet();
    this.createWeeklyTrendsSheet();
    this.createPredictionsSheet();
    this.createDashboardSheet();
    this.createConfigSheet();
    
    Logger.log('All data sheets created successfully');
  },
  
  /**
   * Get or create a sheet by name
   */
  getOrCreateSheet(sheetName) {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
      Logger.log(`Created new sheet: ${sheetName}`);
    }
    
    return sheet;
  },
  
  /**
   * Get existing sheet by name
   */
  getSheet(sheetName) {
    return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  },
  
  /**
   * Create Raw Data sheet with proper headers
   */
  createRawDataSheet() {
    const sheet = this.getOrCreateSheet('Raw_Data');
    
    const headers = [
      'Timestamp',
      'Data_Type',
      'Task_ID_or_User',
      'Task_Type',
      'Task_Text',
      'Task_Value',
      'Priority',
      'Attribute',
      'Tags',
      'Type_Specific_Data'
    ];
    
    this.setHeaders(sheet, headers);
    this.formatSheet(sheet, 'Raw data collected from Habitica API');
  },
  
  /**
   * Create Changes Log sheet
   */
  createChangesLogSheet() {
    const sheet = this.getOrCreateSheet('Changes_Log');
    
    const headers = [
      'Timestamp',
      'Change_Type',
      'Task_ID',
      'Task_Text',
      'Change_Details'
    ];
    
    this.setHeaders(sheet, headers);
    this.formatSheet(sheet, 'Log of detected changes and completions');
  },
  
  /**
   * Create Daily Summaries sheet
   */
  createDailySummariesSheet() {
    const sheet = this.getOrCreateSheet('Daily_Summaries');
    
    const headers = [
      'Date',
      'Total_Completions',
      'Habits_Completed',
      'Dailies_Completed',
      'Todos_Completed',
      'Experience_Gained',
      'Gold_Gained',
      'Average_Task_Value',
      'Streak_Changes',
      'Detailed_Stats'
    ];
    
    this.setHeaders(sheet, headers);
    this.formatSheet(sheet, 'Daily aggregated statistics');
  },
  
  /**
   * Create Weekly Trends sheet
   */
  createWeeklyTrendsSheet() {
    const sheet = this.getOrCreateSheet('Weekly_Trends');
    
    const headers = [
      'Week_Start',
      'Week_End',
      'Avg_Daily_Completions',
      'Total_Completions',
      'Completion_Rate',
      'Experience_Per_Day',
      'Gold_Per_Day',
      'Longest_Streak',
      'Habits_Trend',
      'Dailies_Trend',
      'Performance_Score'
    ];
    
    this.setHeaders(sheet, headers);
    this.formatSheet(sheet, 'Weekly trend analysis');
  },
  
  /**
   * Create Predictions sheet
   */
  createPredictionsSheet() {
    const sheet = this.getOrCreateSheet('Predictions');
    
    const headers = [
      'Prediction_Date',
      'Prediction_Type',
      'Task_ID',
      'Task_Text',
      'Predicted_Value',
      'Confidence_Level',
      'Time_Horizon',
      'Model_Used',
      'Actual_Value',
      'Accuracy'
    ];
    
    this.setHeaders(sheet, headers);
    this.formatSheet(sheet, 'Predictive analytics results');
  },
  
  /**
   * Create Dashboard sheet with charts and summaries
   */
  createDashboardSheet() {
    const sheet = this.getOrCreateSheet('Dashboard');
    
    // Clear existing content
    sheet.clear();
    
    // Create dashboard layout
    this.createDashboardLayout(sheet);
    this.formatSheet(sheet, 'Main analytics dashboard');
  },
  
  /**
   * Create Configuration sheet
   */
  createConfigSheet() {
    const sheet = this.getOrCreateSheet('Config');
    
    const configData = [
      ['Setting', 'Value', 'Description'],
      ['API_Configured', 'FALSE', 'Whether Habitica API is configured'],
      ['Auto_Collection_Enabled', 'FALSE', 'Whether automatic data collection is enabled'],
      ['Collection_Frequency', '6', 'Hours between automatic collections'],
      ['Data_Retention_Days', '730', 'Days to retain raw data (2 years)'],
      ['Prediction_Horizon_Days', '30', 'How many days ahead to predict'],
      ['Last_Collection', '', 'Timestamp of last data collection'],
      ['Total_Collections', '0', 'Total number of successful collections'],
      ['Timezone', 'UTC', 'User timezone for data analysis']
    ];
    
    sheet.getRange(1, 1, configData.length, configData[0].length).setValues(configData);
    this.formatSheet(sheet, 'Configuration settings');
  },
  
  /**
   * Set headers for a sheet
   */
  setHeaders(sheet, headers) {
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      
      // Format headers
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#4285f4');
      headerRange.setFontColor('white');
    }
  },
  
  /**
   * Apply basic formatting to a sheet
   */
  formatSheet(sheet, description) {
    // Freeze header row
    sheet.setFrozenRows(1);
    
    // Auto-resize columns
    sheet.autoResizeColumns(1, sheet.getLastColumn());
    
    // Add description in a note
    if (description) {
      sheet.getRange('A1').setNote(description);
    }
  },
  
  /**
   * Create dashboard layout with placeholders for charts
   */
  createDashboardLayout(sheet) {
    const layoutData = [
      ['HABITICA ANALYTICS DASHBOARD', '', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['CURRENT STATS', '', 'TRENDS', '', 'PREDICTIONS', ''],
      ['Total Tasks:', '=COUNTA(Raw_Data!C:C)', 'Completion Rate Trend', '', 'Next 7 Days', ''],
      ['Habits:', '=COUNTIF(Raw_Data!D:D,"habit")', '(Chart Placeholder)', '', '(Prediction Chart)', ''],
      ['Dailies:', '=COUNTIF(Raw_Data!D:D,"daily")', '', '', '', ''],
      ['Todos:', '=COUNTIF(Raw_Data!D:D,"todo")', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['Current Level:', '=INDEX(Raw_Data!D:D,MATCH(MAX(Raw_Data!A:A),Raw_Data!A:A,0))', 'Weekly Performance', '', 'Streak Predictions', ''],
      ['Experience:', '=INDEX(Raw_Data!E:E,MATCH(MAX(Raw_Data!A:A),Raw_Data!A:A,0))', '(Chart Placeholder)', '', '(Prediction Chart)', ''],
      ['Gold:', '=INDEX(Raw_Data!F:F,MATCH(MAX(Raw_Data!A:A),Raw_Data!A:A,0))', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['RECENT ACTIVITY', '', 'TOP PERFORMING HABITS', '', 'RECOMMENDATIONS', ''],
      ['Last Collection:', '=MAX(Raw_Data!A:A)', '(List of top habits)', '', '(AI-generated tips)', ''],
      ['Total Collections:', '=Config!B7', '', '', '', ''],
      ['', '', '', '', '', '']
    ];
    
    sheet.getRange(1, 1, layoutData.length, layoutData[0].length).setValues(layoutData);
    
    // Format title
    sheet.getRange('A1').setFontSize(16).setFontWeight('bold');
    sheet.mergeCells('A1:F1');
    
    // Format section headers
    const sectionHeaders = ['A3:B3', 'C3:D3', 'E3:F3', 'A9:B9', 'C9:D9', 'E9:F9', 'A13:B13', 'C13:D13', 'E13:F13'];
    sectionHeaders.forEach(range => {
      sheet.getRange(range).setFontWeight('bold').setBackground('#f0f0f0');
    });
  },
  
  /**
   * Update configuration value
   */
  updateConfig(setting, value) {
    const sheet = this.getSheet('Config');
    if (!sheet) return false;
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === setting) {
        sheet.getRange(i + 1, 2).setValue(value);
        return true;
      }
    }
    
    return false;
  },
  
  /**
   * Get configuration value
   */
  getConfig(setting) {
    const sheet = this.getSheet('Config');
    if (!sheet) return null;
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === setting) {
        return data[i][1];
      }
    }
    
    return null;
  },
  
  /**
   * Create charts for visualization
   */
  createCharts() {
    const sheet = this.getSheet('Dashboard');
    if (!sheet) return;
    
    // This would create embedded charts
    // Implementation would depend on specific chart requirements
    Logger.log('Chart creation would be implemented here');
  }
};