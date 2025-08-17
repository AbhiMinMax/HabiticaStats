/**
 * Data Storage Module
 * Handles all data storage operations in Google Sheets
 */

const DataStorage = {
  
  /**
   * Store snapshot data in the Raw Data sheet
   */
  storeSnapshot(snapshot, timestamp) {
    const sheet = SheetManager.getOrCreateSheet('Raw_Data');
    
    // Store user data
    this.storeUserSnapshot(sheet, snapshot.user, timestamp);
    
    // Store tasks data
    this.storeTasksSnapshot(sheet, snapshot.tasks, timestamp);
    
    Logger.log(`Snapshot stored successfully at ${timestamp}`);
  },
  
  /**
   * Store user snapshot data
   */
  storeUserSnapshot(sheet, userData, timestamp) {
    const row = [
      timestamp,
      'user_snapshot',
      userData.profile.name,
      userData.profile.level,
      userData.profile.experience,
      userData.profile.experienceToNextLevel,
      userData.profile.gold,
      userData.profile.health,
      userData.profile.mana,
      userData.stats.str,
      userData.stats.int,
      userData.stats.per,
      userData.stats.con
    ];
    
    sheet.appendRow(row);
  },
  
  /**
   * Store tasks snapshot data
   */
  storeTasksSnapshot(sheet, tasksData, timestamp) {
    for (const [taskId, task] of Object.entries(tasksData)) {
      const row = [
        timestamp,
        'task_snapshot',
        taskId,
        task.type,
        task.text,
        task.value,
        task.priority,
        task.attribute,
        task.tags.join(','),
        // Type-specific data stored as JSON
        JSON.stringify(this.getTypeSpecificData(task))
      ];
      
      sheet.appendRow(row);
    }
  },
  
  /**
   * Extract type-specific data for storage
   */
  getTypeSpecificData(task) {
    const typeData = {};
    
    switch (task.type) {
      case 'habit':
        typeData.counterUp = task.counterUp;
        typeData.counterDown = task.counterDown;
        typeData.up = task.up;
        typeData.down = task.down;
        typeData.frequency = task.frequency;
        break;
      case 'daily':
        typeData.streak = task.streak;
        typeData.completed = task.completed;
        typeData.frequency = task.frequency;
        typeData.everyX = task.everyX;
        typeData.startDate = task.startDate;
        break;
      case 'todo':
        typeData.completed = task.completed;
        typeData.dateCompleted = task.dateCompleted;
        break;
      case 'reward':
        typeData.cost = task.cost;
        break;
    }
    
    return typeData;
  },
  
  /**
   * Store detected changes
   */
  storeChanges(changes, timestamp) {
    const sheet = SheetManager.getOrCreateSheet('Changes_Log');
    
    for (const change of changes) {
      const row = [
        timestamp,
        change.type,
        change.taskId || '',
        change.taskText || '',
        JSON.stringify(change)
      ];
      
      sheet.appendRow(row);
    }
    
    Logger.log(`Stored ${changes.length} changes`);
  },
  
  /**
   * Get the last stored snapshot
   */
  getLastSnapshot() {
    try {
      const sheet = SheetManager.getSheet('Raw_Data');
      if (!sheet) return null;
      
      const data = sheet.getDataRange().getValues();
      if (data.length <= 1) return null; // Only headers
      
      // Find the most recent snapshot timestamp
      let latestTimestamp = null;
      const snapshotRows = data.filter(row => row[1] === 'user_snapshot' || row[1] === 'task_snapshot');
      
      if (snapshotRows.length === 0) return null;
      
      for (const row of snapshotRows) {
        const timestamp = new Date(row[0]);
        if (!latestTimestamp || timestamp > latestTimestamp) {
          latestTimestamp = timestamp;
        }
      }
      
      // Reconstruct the snapshot from stored data
      return this.reconstructSnapshot(latestTimestamp);
      
    } catch (error) {
      Logger.log(`Error getting last snapshot: ${error.toString()}`);
      return null;
    }
  },
  
  /**
   * Reconstruct snapshot from stored data
   */
  reconstructSnapshot(timestamp) {
    const sheet = SheetManager.getSheet('Raw_Data');
    const data = sheet.getDataRange().getValues();
    
    const snapshot = {
      timestamp: timestamp,
      user: null,
      tasks: {}
    };
    
    for (const row of data) {
      const rowTimestamp = new Date(row[0]);
      if (Math.abs(rowTimestamp - timestamp) < 60000) { // Within 1 minute
        
        if (row[1] === 'user_snapshot') {
          snapshot.user = {
            profile: {
              name: row[2],
              level: row[3],
              experience: row[4],
              experienceToNextLevel: row[5],
              gold: row[6],
              health: row[7],
              mana: row[8]
            },
            stats: {
              str: row[9],
              int: row[10],
              per: row[11],
              con: row[12]
            }
          };
        }
        
        if (row[1] === 'task_snapshot') {
          const taskId = row[2];
          const typeSpecificData = JSON.parse(row[9] || '{}');
          
          snapshot.tasks[taskId] = {
            id: taskId,
            type: row[3],
            text: row[4],
            value: row[5],
            priority: row[6],
            attribute: row[7],
            tags: row[8] ? row[8].split(',') : [],
            ...typeSpecificData
          };
        }
      }
    }
    
    return snapshot;
  },
  
  /**
   * Get historical data for analysis
   */
  getHistoricalData(startDate, endDate) {
    const sheet = SheetManager.getSheet('Raw_Data');
    if (!sheet) return { user: [], tasks: [] };
    
    const data = sheet.getDataRange().getValues();
    const filteredData = { user: [], tasks: [] };
    
    for (const row of data.slice(1)) { // Skip headers
      const timestamp = new Date(row[0]);
      
      if (timestamp >= startDate && timestamp <= endDate) {
        if (row[1] === 'user_snapshot') {
          filteredData.user.push({
            timestamp: timestamp,
            name: row[2],
            level: row[3],
            experience: row[4],
            gold: row[6],
            health: row[7],
            mana: row[8]
          });
        }
        
        if (row[1] === 'task_snapshot') {
          const typeSpecificData = JSON.parse(row[9] || '{}');
          filteredData.tasks.push({
            timestamp: timestamp,
            taskId: row[2],
            type: row[3],
            text: row[4],
            value: row[5],
            ...typeSpecificData
          });
        }
      }
    }
    
    return filteredData;
  },
  
  /**
   * Get completion events for analysis
   */
  getCompletionEvents(startDate, endDate) {
    const sheet = SheetManager.getSheet('Changes_Log');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const completionEvents = [];
    
    const completionTypes = [
      'habit_completed_up',
      'habit_completed_down',
      'daily_completed',
      'todo_completed'
    ];
    
    for (const row of data.slice(1)) { // Skip headers
      const timestamp = new Date(row[0]);
      const changeType = row[1];
      
      if (timestamp >= startDate && timestamp <= endDate && 
          completionTypes.includes(changeType)) {
        
        const changeData = JSON.parse(row[4]);
        completionEvents.push({
          timestamp: timestamp,
          type: changeType,
          taskId: row[2],
          taskText: row[3],
          ...changeData
        });
      }
    }
    
    return completionEvents.sort((a, b) => a.timestamp - b.timestamp);
  },
  
  /**
   * Store daily summary statistics
   */
  storeDailySummary(date, summary) {
    const sheet = SheetManager.getOrCreateSheet('Daily_Summaries');
    
    const row = [
      date,
      summary.totalCompletions,
      summary.habitsCompleted,
      summary.dailiesCompleted,
      summary.todosCompleted,
      summary.experienceGained,
      summary.goldGained,
      summary.averageTaskValue,
      summary.streakChanges,
      JSON.stringify(summary.detailedStats)
    ];
    
    sheet.appendRow(row);
  }
};