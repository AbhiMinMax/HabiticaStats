# Habitica Analytics Dashboard

A comprehensive Google Apps Script-based analytics and prediction system for Habitica users. This dashboard provides deep insights into your habit completion patterns, generates predictive models for future behavior, and offers actionable recommendations for habit improvement.

## 🚀 Features

### 📊 Data Collection
- **Multiple Collection Strategies**: Daily snapshots, real-time monitoring, change detection
- **Automated Collection**: Configurable intervals (1-24 hours)
- **Rate Limiting Compliance**: Respects Habitica API limits
- **Error Handling**: Robust error recovery and logging

### 📈 Statistical Analysis
- **Comprehensive Statistics**: Completion rates, trends, performance metrics
- **Pattern Recognition**: Behavioral patterns, seasonal trends, motivation cycles
- **Streak Analysis**: Current streaks, longest streaks, break patterns
- **Task Performance**: Individual task analysis and recommendations

### 🔮 Predictive Analytics
- **Completion Predictions**: Daily probability forecasts for each habit/daily
- **Streak Forecasting**: Maintenance probability and growth scenarios
- **Risk Assessment**: Burnout, overcommitment, and motivation decline warnings
- **Goal Achievement**: Timeline predictions with multiple scenarios
- **Behavioral Modeling**: Advanced pattern recognition and trend analysis

### 📋 Comprehensive Reporting
- **Executive Summaries**: Key metrics, achievements, challenges, outlook
- **Daily/Weekly/Monthly Reports**: Automated trend analysis
- **Visual Dashboard**: Real-time charts and performance indicators
- **Personalized Recommendations**: AI-generated suggestions for improvement

### 🤖 Automation
- **Scheduled Collection**: Automatic data gathering every 6 hours
- **Daily Reports**: Generated automatically at 11 PM
- **Weekly Analysis**: Comprehensive reviews every Sunday
- **Health Monitoring**: Automatic system health checks

## 🛠 Installation & Setup

### Prerequisites
- Google account with Google Sheets access
- Habitica account with API access
- Basic familiarity with Google Sheets

### Step 1: Create Google Apps Script Project
1. Open [Google Apps Script](https://script.google.com)
2. Click "New Project"
3. Copy all `.gs` files from this repository into the script editor
4. Copy `ConfigDialog.html` and create it as an HTML file
5. Save the project with a descriptive name

### Step 2: Create Google Sheets
1. Create a new Google Sheets document
2. Open Extensions > Apps Script
3. Paste the code files into the script editor
4. Save and authorize the script

### Step 3: Configure Habitica API
1. Go to [Habitica API Settings](https://habitica.com/user/settings/api)
2. Copy your User ID and API Token
3. In your Google Sheets, run the "Setup API Configuration" from the Habitica Analytics menu
4. Enter your credentials and test the connection

### Step 4: Initialize System
1. Run "Manual Data Collection" to gather initial data
2. Run "Generate Report" to create your first analytics report
3. Optionally enable "Setup Automated Collection" for continuous monitoring

## 📊 Dashboard Overview

### Main Dashboard Sheet
- **Current Stats**: Live task counts, level, experience, gold
- **Trends**: Visual representation of completion patterns
- **Predictions**: Forecasts for the next 7-30 days
- **Recommendations**: Personalized suggestions for improvement

### Data Sheets
- **Raw_Data**: All collected snapshots and API responses
- **Changes_Log**: Detailed log of task completions and changes
- **Daily_Summaries**: Aggregated daily statistics
- **Weekly_Trends**: Weekly performance analysis
- **Predictions**: Prediction results and accuracy tracking

### Analysis Sheets
- **Dashboard**: Main visual overview with charts and summaries
- **Config**: System configuration and settings

## 🔧 Configuration Options

### Collection Settings
- **Frequency**: 1-24 hours between collections
- **Data Retention**: How long to keep raw data (default: 2 years)
- **Timezone**: Your local timezone for accurate analysis

### Prediction Settings
- **Horizon**: How many days ahead to predict (default: 30)
- **Confidence Thresholds**: Minimum confidence levels for alerts
- **Model Weights**: Relative importance of different prediction algorithms

### Automation Settings
- **Auto Collection**: Enable/disable automatic data gathering
- **Report Generation**: Schedule for daily/weekly reports
- **Notifications**: Email alerts for important insights

## 📱 Usage Guide

### Manual Operations
1. **Collect Data**: Gather current state from Habitica API
2. **Generate Report**: Create comprehensive analytics report
3. **Run Predictions**: Generate forecasts for upcoming days
4. **Setup Automation**: Enable automatic data collection

### Automated Operations
- **Data Collection**: Runs every 6 hours automatically
- **Daily Reports**: Generated at 11 PM daily
- **Weekly Analysis**: Comprehensive review every Sunday at 8 AM

### Reading Your Analytics

#### Key Metrics to Watch
- **Completion Rate**: Percentage of tasks completed daily
- **Consistency Score**: How regular your habit completion is
- **Momentum**: Recent performance vs. historical average
- **Risk Indicators**: Early warnings for potential issues

#### Understanding Predictions
- **Probability**: Likelihood of completing each task (0-100%)
- **Confidence**: How reliable the prediction is
- **Scenarios**: Best/worst/realistic case outcomes
- **Recommendations**: Actions to improve predicted outcomes

## 🎯 Advanced Features

### Predictive Models
- **Moving Average**: Simple trend-based predictions
- **Linear Regression**: Mathematical trend analysis
- **Seasonal Models**: Day-of-week and time-based patterns
- **Markov Chains**: State transition modeling
- **Ensemble Methods**: Combined model predictions

### Risk Assessment
- **Burnout Risk**: Based on completion intensity
- **Overcommitment Risk**: Too many active tasks
- **Motivation Decline**: Detecting downward trends
- **Seasonal Risk**: Holiday and weekend impacts

### Behavioral Insights
- **Optimal Timing**: Best hours/days for each habit
- **Completion Clustering**: When habits tend to happen together
- **Streak Patterns**: What leads to successful streaks
- **Recovery Analysis**: How quickly you bounce back from breaks

## 🔒 Privacy & Security

### Data Protection
- **Local Storage**: All data stays in your Google Drive
- **Encrypted Credentials**: API tokens securely stored
- **No Third-Party Sharing**: Your data never leaves Google's servers
- **Anonymized Exports**: Personal information stripped from exports

### Access Control
- **User-Only Access**: Only you can see your analytics
- **Controlled Sharing**: Share specific sheets if desired
- **Audit Trail**: Complete log of all data access

## ⚡ Performance & Limits

### Google Apps Script Limits
- **Execution Time**: 6 minutes per function call
- **Daily Triggers**: 20,000 trigger executions per day
- **API Calls**: Rate limited to respect Habitica's limits
- **Storage**: 100MB for scripts, unlimited for Sheets data

### Optimization Features
- **Efficient Querying**: Minimal API calls through intelligent caching
- **Batch Processing**: Multiple operations in single execution
- **Smart Scheduling**: Optimal timing for data collection
- **Error Recovery**: Automatic retry and fallback mechanisms

## 🐛 Troubleshooting

### Common Issues

#### "API Connection Failed"
- Verify your User ID and API Token are correct
- Check that your Habitica account is active
- Ensure you haven't exceeded API rate limits

#### "Data Collection Stopped"
- Check trigger status in the advanced configuration
- Verify your script hasn't been disabled
- Look for errors in the execution log

#### "Predictions Not Accurate"
- Allow 30+ days for model training
- Check data quality and consistency
- Verify timezone settings are correct

#### "Dashboard Not Updating"
- Manually run "Generate Report"
- Check for calculation errors in formulas
- Refresh the spreadsheet

### Getting Help
1. Check the system status from the menu
2. Review execution logs in Apps Script editor
3. Export data for manual analysis if needed
4. Reset system as last resort (destroys all data)

## 🔄 Updates & Maintenance

### Regular Maintenance
- **Monitor System Health**: Check status weekly
- **Review Predictions**: Validate accuracy monthly
- **Clean Old Data**: Archive data older than retention period
- **Update Configuration**: Adjust settings as habits change

### Backup Recommendations
- **Export Data**: Monthly data exports for backup
- **Copy Spreadsheet**: Duplicate important analysis sheets
- **Document Changes**: Keep track of configuration modifications

## 🚀 Future Enhancements

### Planned Features
- **Machine Learning Integration**: TensorFlow.js for advanced predictions
- **Social Benchmarking**: Anonymous comparison with other users
- **Goal Integration**: Automatic goal tracking and achievement prediction
- **Mobile Optimization**: Better mobile viewing and interaction

### Integration Possibilities
- **Google Calendar**: Time-based habit scheduling
- **Google Fit**: Health data correlation
- **Weather API**: Environmental factor analysis
- **Custom Webhooks**: Integration with other apps

## 📄 License

This project is open source and available under the MIT License. Feel free to modify, distribute, and use for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to:
- Report bugs and issues
- Suggest new features
- Submit code improvements
- Share analytics insights

## 📞 Support

For support and questions:
1. Check this README for common solutions
2. Review the system status and logs
3. Export your data if needed for analysis
4. Use the built-in help system in the dashboard

---

**Note**: This system is designed for personal analytics and habit improvement. Always ensure you comply with Habitica's Terms of Service when using their API.