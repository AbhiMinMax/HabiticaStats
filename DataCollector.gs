/**
 * Data Collection Module
 * Implements multiple strategies for collecting Habitica data
 */

const DataCollector = {
  
  /**
   * Main data collection function - orchestrates all collection methods
   */
  collectData() {
    const timestamp = new Date();
    Logger.log(`Starting data collection at ${timestamp}`);
    
    try {
      // Strategy 1: Daily snapshot collection
      const snapshot = this.captureSnapshot(timestamp);
      
      // Strategy 2: Change detection (if previous data exists)
      const changes = this.detectChanges(snapshot);
      
      // Store collected data
      DataStorage.storeSnapshot(snapshot, timestamp);
      if (changes.length > 0) {
        DataStorage.storeChanges(changes, timestamp);
      }
      
      Logger.log(`Data collection completed successfully. Collected ${changes.length} changes.`);
      return {
        success: true,
        snapshot: snapshot,
        changes: changes,
        timestamp: timestamp
      };
      
    } catch (error) {
      Logger.log(`Data collection failed: ${error.toString()}`);
      return {
        success: false,
        error: error.toString(),
        timestamp: timestamp
      };
    }
  },
  
  /**
   * Strategy 1: Capture complete snapshot of current state
   */
  captureSnapshot(timestamp) {
    const endpoints = {
      user: '/user',
      tasks: '/tasks/user',
      tags: '/tags'
    };
    
    const data = HabiticaAPI.batchRequests(endpoints);
    
    const snapshot = {
      timestamp: timestamp,
      user: this.processUserData(data.user),
      tasks: this.processTasksData(data.tasks),
      tags: this.processTagsData(data.tags)
    };
    
    return snapshot;
  },
  
  /**
   * Strategy 2: Detect changes from previous snapshot
   */
  detectChanges(currentSnapshot) {
    const previousSnapshot = DataStorage.getLastSnapshot();
    const changes = [];
    
    if (!previousSnapshot) {
      Logger.log('No previous snapshot found - this appears to be the first collection');
      return changes;
    }
    
    // Detect task completion changes
    const taskChanges = this.detectTaskChanges(
      previousSnapshot.tasks,
      currentSnapshot.tasks
    );
    changes.push(...taskChanges);
    
    // Detect user stat changes
    const userChanges = this.detectUserChanges(
      previousSnapshot.user,
      currentSnapshot.user
    );
    changes.push(...userChanges);
    
    return changes;
  },
  
  /**
   * Process user data from API response
   */
  processUserData(userData) {
    if (userData.error) {
      throw new Error(`Failed to fetch user data: ${userData.error}`);
    }
    
    const user = userData.data;
    return {
      profile: {
        name: user.profile.name,
        level: user.stats.lvl,
        experience: user.stats.exp,
        experienceToNextLevel: user.stats.toNextLevel,
        gold: user.stats.gp,
        silver: user.stats.gp * 100 % 100,
        health: user.stats.hp,
        mana: user.stats.mp || 0
      },
      stats: {
        str: user.stats.str,
        int: user.stats.int,
        per: user.stats.per,
        con: user.stats.con
      },
      preferences: {
        timezone: user.preferences.timezone || 'UTC'
      }
    };
  },
  
  /**
   * Process tasks data from API response
   */
  processTasksData(tasksData) {
    if (tasksData.error) {
      throw new Error(`Failed to fetch tasks data: ${tasksData.error}`);
    }
    
    const tasks = tasksData.data;
    const processedTasks = {};
    
    for (const task of tasks) {
      processedTasks[task.id] = {
        id: task.id,
        type: task.type,
        text: task.text,
        value: task.value,
        priority: task.priority,
        attribute: task.attribute,
        tags: task.tags || [],
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
        // Type-specific fields
        ...(task.type === 'habit' && {
          up: task.up,
          down: task.down,
          counterUp: task.counterUp || 0,
          counterDown: task.counterDown || 0,
          frequency: task.frequency
        }),
        ...(task.type === 'daily' && {
          streak: task.streak || 0,
          completed: task.completed || false,
          frequency: task.frequency,
          everyX: task.everyX,
          startDate: task.startDate
        }),
        ...(task.type === 'todo' && {
          completed: task.completed || false,
          dateCompleted: task.dateCompleted
        }),
        ...(task.type === 'reward' && {
          cost: task.cost
        })
      };
    }
    
    return processedTasks;
  },
  
  /**
   * Process tags data from API response
   */
  processTagsData(tagsData) {
    if (tagsData.error) {
      Logger.log(`Warning: Failed to fetch tags data: ${tagsData.error}`);
      return [];
    }
    
    return tagsData.data.map(tag => ({
      id: tag.id,
      name: tag.name
    }));
  },
  
  /**
   * Detect changes in tasks between snapshots
   */
  detectTaskChanges(previousTasks, currentTasks) {
    const changes = [];
    
    for (const [taskId, currentTask] of Object.entries(currentTasks)) {
      const previousTask = previousTasks[taskId];
      
      if (!previousTask) {
        // New task created
        changes.push({
          type: 'task_created',
          taskId: taskId,
          taskType: currentTask.type,
          taskText: currentTask.text,
          value: currentTask.value
        });
        continue;
      }
      
      // Check for task completions and value changes
      if (currentTask.type === 'habit') {
        if (currentTask.counterUp > previousTask.counterUp) {
          changes.push({
            type: 'habit_completed_up',
            taskId: taskId,
            taskText: currentTask.text,
            previousValue: previousTask.value,
            newValue: currentTask.value,
            completionCount: currentTask.counterUp - previousTask.counterUp
          });
        }
        if (currentTask.counterDown > previousTask.counterDown) {
          changes.push({
            type: 'habit_completed_down',
            taskId: taskId,
            taskText: currentTask.text,
            previousValue: previousTask.value,
            newValue: currentTask.value,
            completionCount: currentTask.counterDown - previousTask.counterDown
          });
        }
      }
      
      if (currentTask.type === 'daily') {
        if (currentTask.completed && !previousTask.completed) {
          changes.push({
            type: 'daily_completed',
            taskId: taskId,
            taskText: currentTask.text,
            previousValue: previousTask.value,
            newValue: currentTask.value,
            streak: currentTask.streak
          });
        }
        
        if (currentTask.streak !== previousTask.streak) {
          changes.push({
            type: 'daily_streak_changed',
            taskId: taskId,
            taskText: currentTask.text,
            previousStreak: previousTask.streak,
            newStreak: currentTask.streak
          });
        }
      }
      
      if (currentTask.type === 'todo') {
        if (currentTask.completed && !previousTask.completed) {
          changes.push({
            type: 'todo_completed',
            taskId: taskId,
            taskText: currentTask.text,
            previousValue: previousTask.value,
            newValue: currentTask.value,
            completedDate: currentTask.dateCompleted
          });
        }
      }
    }
    
    // Check for deleted tasks
    for (const [taskId, previousTask] of Object.entries(previousTasks)) {
      if (!currentTasks[taskId]) {
        changes.push({
          type: 'task_deleted',
          taskId: taskId,
          taskType: previousTask.type,
          taskText: previousTask.text
        });
      }
    }
    
    return changes;
  },
  
  /**
   * Detect changes in user stats between snapshots
   */
  detectUserChanges(previousUser, currentUser) {
    const changes = [];
    
    // Level changes
    if (currentUser.profile.level > previousUser.profile.level) {
      changes.push({
        type: 'level_up',
        previousLevel: previousUser.profile.level,
        newLevel: currentUser.profile.level
      });
    }
    
    // Experience changes
    const expChange = currentUser.profile.experience - previousUser.profile.experience;
    if (expChange !== 0) {
      changes.push({
        type: 'experience_changed',
        experienceGained: expChange,
        previousExp: previousUser.profile.experience,
        newExp: currentUser.profile.experience
      });
    }
    
    // Gold changes
    const goldChange = currentUser.profile.gold - previousUser.profile.gold;
    if (Math.abs(goldChange) > 0.01) { // Account for floating point precision
      changes.push({
        type: 'gold_changed',
        goldChanged: goldChange,
        previousGold: previousUser.profile.gold,
        newGold: currentUser.profile.gold
      });
    }
    
    return changes;
  },
  
  /**
   * Strategy 3: Fallback data collection via web scraping
   */
  fallbackDataCollection() {
    Logger.log('Attempting fallback data collection method');
    // This would implement web scraping from Habitica's web interface
    // as a backup when API is unavailable or rate limited
    // Implementation would go here
  }
};