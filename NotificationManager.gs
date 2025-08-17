/**
 * Notification Management Module
 * Handles email notifications and alerts
 */

const NotificationManager = {
  
  /**
   * Send weekly digest email
   */
  sendWeeklyDigest() {
    try {
      const userEmail = Session.getActiveUser().getEmail();
      if (!userEmail) {
        Logger.log('No user email available for notifications');
        return;
      }
      
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - (7 * 24 * 60 * 60 * 1000));
      
      const report = ReportGenerator.generateReport();
      const emailContent = this.createWeeklyDigestContent(report);
      
      GmailApp.sendEmail(
        userEmail,
        '📊 Habitica Analytics - Weekly Digest',
        emailContent.text,
        {
          htmlBody: emailContent.html,
          name: 'Habitica Analytics Dashboard'
        }
      );
      
      Logger.log(`Weekly digest sent to ${userEmail}`);
      return { success: true, message: 'Weekly digest sent successfully' };
      
    } catch (error) {
      Logger.log(`Weekly digest failed: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  },
  
  /**
   * Send streak risk alert
   */
  sendStreakRiskAlert(taskName, riskLevel, daysToBreak) {
    try {
      const userEmail = Session.getActiveUser().getEmail();
      if (!userEmail) return;
      
      const subject = `⚠️ Streak Risk Alert: ${taskName}`;
      const content = this.createStreakAlertContent(taskName, riskLevel, daysToBreak);
      
      GmailApp.sendEmail(
        userEmail,
        subject,
        content.text,
        {
          htmlBody: content.html,
          name: 'Habitica Analytics Dashboard'
        }
      );
      
      Logger.log(`Streak alert sent for ${taskName}`);
      
    } catch (error) {
      Logger.log(`Streak alert failed: ${error.toString()}`);
    }
  },
  
  /**
   * Send motivation decline alert
   */
  sendMotivationAlert(declinePercentage, suggestions) {
    try {
      const userEmail = Session.getActiveUser().getEmail();
      if (!userEmail) return;
      
      const subject = `💪 Motivation Boost Needed - ${Math.round(declinePercentage)}% decline detected`;
      const content = this.createMotivationAlertContent(declinePercentage, suggestions);
      
      GmailApp.sendEmail(
        userEmail,
        subject,
        content.text,
        {
          htmlBody: content.html,
          name: 'Habitica Analytics Dashboard'
        }
      );
      
      Logger.log(`Motivation alert sent`);
      
    } catch (error) {
      Logger.log(`Motivation alert failed: ${error.toString()}`);
    }
  },
  
  /**
   * Send achievement notification
   */
  sendAchievementNotification(achievement) {
    try {
      const userEmail = Session.getActiveUser().getEmail();
      if (!userEmail) return;
      
      const subject = `🎉 Achievement Unlocked: ${achievement.title}`;
      const content = this.createAchievementContent(achievement);
      
      GmailApp.sendEmail(
        userEmail,
        subject,
        content.text,
        {
          htmlBody: content.html,
          name: 'Habitica Analytics Dashboard'
        }
      );
      
      Logger.log(`Achievement notification sent: ${achievement.title}`);
      
    } catch (error) {
      Logger.log(`Achievement notification failed: ${error.toString()}`);
    }
  },
  
  /**
   * Create weekly digest email content
   */
  createWeeklyDigestContent(report) {
    const stats = report.statistics.overview;
    const performance = report.statistics.performance.last7Days;
    const summary = report.summary;
    
    const text = `
HABITICA ANALYTICS - WEEKLY DIGEST

📊 THIS WEEK'S HIGHLIGHTS
• Total Completions: ${stats.totalCompletions}
• Average Daily: ${performance.averagePerDay.toFixed(1)}
• Active Days: ${performance.consistency * 7}/7
• Completion Trend: ${stats.completionTrend}

🏆 ACHIEVEMENTS
${summary.achievements.map(a => `• ${a.title}: ${a.description}`).join('\n')}

⚠️ CHALLENGES
${summary.challenges.map(c => `• ${c.title}: ${c.description}`).join('\n')}

💡 TOP RECOMMENDATIONS
${summary.recommendations.map(r => `• ${r.title}: ${r.description}`).join('\n')}

🔮 NEXT WEEK OUTLOOK
${summary.outlook.nextWeekPrediction.outlook.toUpperCase()} confidence for achieving your goals.

---
View your full dashboard: [Open Spreadsheet]
Manage settings: Run "Advanced Configuration" from menu
`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #5a4fcf; text-align: center; border-bottom: 2px solid #e0e0e0; padding-bottom: 10px;">
        🏃‍♀️ Habitica Analytics - Weekly Digest
      </h1>
      
      <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h2 style="color: #333; margin-top: 0;">📊 This Week's Highlights</h2>
        <ul style="list-style: none; padding: 0;">
          <li style="margin: 8px 0;"><strong>Total Completions:</strong> ${stats.totalCompletions}</li>
          <li style="margin: 8px 0;"><strong>Average Daily:</strong> ${performance.averagePerDay.toFixed(1)}</li>
          <li style="margin: 8px 0;"><strong>Active Days:</strong> ${Math.round(performance.consistency * 7)}/7</li>
          <li style="margin: 8px 0;"><strong>Completion Trend:</strong> 
            <span style="color: ${stats.completionTrend === 'improving' ? '#28a745' : stats.completionTrend === 'declining' ? '#dc3545' : '#6c757d'};">
              ${stats.completionTrend.toUpperCase()}
            </span>
          </li>
        </ul>
      </div>
      
      ${summary.achievements.length > 0 ? `
      <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h2 style="color: #155724; margin-top: 0;">🏆 Achievements</h2>
        <ul>
          ${summary.achievements.map(a => `<li><strong>${a.title}:</strong> ${a.description}</li>`).join('')}
        </ul>
      </div>
      ` : ''}
      
      ${summary.challenges.length > 0 ? `
      <div style="background-color: #f8d7da; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h2 style="color: #721c24; margin-top: 0;">⚠️ Areas for Improvement</h2>
        <ul>
          ${summary.challenges.map(c => `<li><strong>${c.title}:</strong> ${c.description}</li>`).join('')}
        </ul>
      </div>
      ` : ''}
      
      <div style="background-color: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h2 style="color: #0056b3; margin-top: 0;">💡 Top Recommendations</h2>
        <ul>
          ${summary.recommendations.map(r => `<li><strong>${r.title}:</strong> ${r.description}</li>`).join('')}
        </ul>
      </div>
      
      <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h2 style="color: #856404; margin-top: 0;">🔮 Next Week Outlook</h2>
        <p><strong>${summary.outlook.nextWeekPrediction.outlook.toUpperCase()}</strong> confidence for achieving your goals.</p>
        <p>Focus areas: ${summary.outlook.focusAreas.join(', ')}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #f8f9fa; border-radius: 8px;">
        <p style="margin: 0; color: #666;">
          <strong>View your full dashboard or manage settings in your Google Sheets</strong>
        </p>
        <p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">
          Generated by Habitica Analytics Dashboard
        </p>
      </div>
    </div>
    `;
    
    return { text, html };
  },
  
  /**
   * Create streak alert content
   */
  createStreakAlertContent(taskName, riskLevel, daysToBreak) {
    const urgency = riskLevel === 'high' ? 'URGENT' : riskLevel === 'medium' ? 'WARNING' : 'NOTICE';
    const emoji = riskLevel === 'high' ? '🚨' : riskLevel === 'medium' ? '⚠️' : 'ℹ️';
    
    const text = `
STREAK RISK ALERT - ${urgency}

${emoji} Task: ${taskName}
Risk Level: ${riskLevel.toUpperCase()}
Estimated days until break: ${daysToBreak}

RECOMMENDED ACTIONS:
• Complete this task as soon as possible
• Set a reminder for tomorrow
• Consider reducing difficulty temporarily
• Review what's blocking completion

Don't let your streak break now! You've come so far.

---
View full analytics in your dashboard
`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
      <div style="background-color: ${riskLevel === 'high' ? '#f8d7da' : '#fff3cd'}; padding: 20px; border-radius: 8px; text-align: center;">
        <h1 style="color: ${riskLevel === 'high' ? '#721c24' : '#856404'}; margin: 0;">
          ${emoji} Streak Risk Alert
        </h1>
        <h2 style="margin: 10px 0; color: #333;">${taskName}</h2>
        <p style="font-size: 18px; margin: 10px 0;">
          <strong>Risk Level: ${riskLevel.toUpperCase()}</strong>
        </p>
        <p style="font-size: 16px; margin: 0;">
          Estimated ${daysToBreak} days until potential break
        </p>
      </div>
      
      <div style="background-color: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #0056b3; margin-top: 0;">🎯 Recommended Actions</h3>
        <ul>
          <li>Complete this task as soon as possible</li>
          <li>Set a reminder for tomorrow</li>
          <li>Consider reducing difficulty temporarily</li>
          <li>Review what's blocking completion</li>
        </ul>
      </div>
      
      <div style="text-align: center; padding: 15px;">
        <p style="font-size: 16px; color: #5a4fcf; margin: 0;">
          <strong>Don't let your streak break now! You've come so far. 💪</strong>
        </p>
      </div>
    </div>
    `;
    
    return { text, html };
  },
  
  /**
   * Create motivation alert content
   */
  createMotivationAlertContent(declinePercentage, suggestions) {
    const text = `
MOTIVATION BOOST NEEDED

📉 We've detected a ${Math.round(declinePercentage)}% decline in your recent activity.

This is normal - everyone has ups and downs! Here's how to get back on track:

SUGGESTIONS:
${suggestions.map(s => `• ${s}`).join('\n')}

QUICK WINS:
• Complete one easy task right now
• Review your "why" for these habits
• Celebrate small victories
• Consider taking a planned rest day

Remember: Progress isn't always linear. You've got this! 🌟

---
View detailed analytics in your dashboard
`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
      <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; text-align: center;">
        <h1 style="color: #856404; margin: 0;">💪 Motivation Boost Needed</h1>
        <p style="font-size: 18px; margin: 15px 0;">
          We've detected a <strong>${Math.round(declinePercentage)}%</strong> decline in your recent activity.
        </p>
        <p style="color: #666;">This is normal - everyone has ups and downs!</p>
      </div>
      
      <div style="background-color: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #0056b3; margin-top: 0;">💡 Personalized Suggestions</h3>
        <ul>
          ${suggestions.map(s => `<li>${s}</li>`).join('')}
        </ul>
      </div>
      
      <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #155724; margin-top: 0;">🎯 Quick Wins</h3>
        <ul>
          <li>Complete one easy task right now</li>
          <li>Review your "why" for these habits</li>
          <li>Celebrate small victories</li>
          <li>Consider taking a planned rest day</li>
        </ul>
      </div>
      
      <div style="text-align: center; padding: 15px;">
        <p style="font-size: 16px; color: #5a4fcf; margin: 0;">
          <strong>Remember: Progress isn't always linear. You've got this! 🌟</strong>
        </p>
      </div>
    </div>
    `;
    
    return { text, html };
  },
  
  /**
   * Create achievement notification content
   */
  createAchievementContent(achievement) {
    const text = `
ACHIEVEMENT UNLOCKED!

🎉 ${achievement.title}

${achievement.description}

This is a significant milestone in your habit journey. Take a moment to celebrate this success!

${achievement.impact === 'high' ? 'This is a major achievement that shows real progress!' : 
  achievement.impact === 'medium' ? 'Great work on reaching this milestone!' : 
  'Every step forward counts - well done!'}

Keep up the excellent work! 🌟

---
View your full achievements in the dashboard
`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
      <div style="background-color: #d4edda; padding: 30px; border-radius: 8px; text-align: center;">
        <h1 style="color: #155724; margin: 0; font-size: 28px;">🎉 Achievement Unlocked!</h1>
        <h2 style="color: #333; margin: 20px 0;">${achievement.title}</h2>
        <p style="font-size: 16px; color: #666; margin: 0;">${achievement.description}</p>
      </div>
      
      <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <p style="font-size: 16px; color: #856404; margin: 0;">
          ${achievement.impact === 'high' ? '🏆 This is a major achievement that shows real progress!' : 
            achievement.impact === 'medium' ? '⭐ Great work on reaching this milestone!' : 
            '✨ Every step forward counts - well done!'}
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px;">
        <p style="font-size: 18px; color: #5a4fcf; margin: 0;">
          <strong>Keep up the excellent work! 🌟</strong>
        </p>
        <p style="font-size: 14px; color: #666; margin: 15px 0 0 0;">
          This is a significant milestone in your habit journey.<br>
          Take a moment to celebrate this success!
        </p>
      </div>
    </div>
    `;
    
    return { text, html };
  },
  
  /**
   * Check and send alerts based on current data
   */
  checkAndSendAlerts() {
    try {
      const predictions = PredictiveAnalytics.runPredictions(7);
      const alertsSent = [];
      
      // Check for streak risks
      Object.entries(predictions.streakPredictions).forEach(([taskId, prediction]) => {
        if (prediction.breakRisk && prediction.breakRisk.probability > 0.7) {
          this.sendStreakRiskAlert(
            prediction.taskText,
            prediction.breakRisk.level,
            prediction.breakRisk.estimatedDays
          );
          alertsSent.push(`Streak risk: ${prediction.taskText}`);
        }
      });
      
      // Check for motivation decline
      const motivationRisk = predictions.riskAssessments.motivationDeclineRisk;
      if (motivationRisk.riskLevel === 'high') {
        this.sendMotivationAlert(
          motivationRisk.declineRate * 100,
          [motivationRisk.recommendation]
        );
        alertsSent.push('Motivation decline alert');
      }
      
      // Check for achievements
      const report = ReportGenerator.generateReport();
      const recentAchievements = report.summary.achievements.filter(a => a.impact === 'high');
      
      recentAchievements.forEach(achievement => {
        this.sendAchievementNotification(achievement);
        alertsSent.push(`Achievement: ${achievement.title}`);
      });
      
      Logger.log(`Alerts checked and sent: ${alertsSent.join(', ') || 'None'}`);
      return { success: true, alertsSent };
      
    } catch (error) {
      Logger.log(`Alert checking failed: ${error.toString()}`);
      return { success: false, error: error.toString() };
    }
  },
  
  /**
   * Get notification preferences
   */
  getNotificationPreferences() {
    return {
      weeklyDigest: SheetManager.getConfig('Weekly_Digest_Enabled') !== 'FALSE',
      streakAlerts: SheetManager.getConfig('Streak_Alerts_Enabled') !== 'FALSE',
      motivationAlerts: SheetManager.getConfig('Motivation_Alerts_Enabled') !== 'FALSE',
      achievementAlerts: SheetManager.getConfig('Achievement_Alerts_Enabled') !== 'FALSE'
    };
  },
  
  /**
   * Update notification preferences
   */
  updateNotificationPreferences(preferences) {
    SheetManager.updateConfig('Weekly_Digest_Enabled', preferences.weeklyDigest ? 'TRUE' : 'FALSE');
    SheetManager.updateConfig('Streak_Alerts_Enabled', preferences.streakAlerts ? 'TRUE' : 'FALSE');
    SheetManager.updateConfig('Motivation_Alerts_Enabled', preferences.motivationAlerts ? 'TRUE' : 'FALSE');
    SheetManager.updateConfig('Achievement_Alerts_Enabled', preferences.achievementAlerts ? 'TRUE' : 'FALSE');
  }
};