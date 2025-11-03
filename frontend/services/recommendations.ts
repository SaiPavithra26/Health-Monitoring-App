import { Preferences, SmartRecommendation } from '../types';

class RecommendationEngine {
  generateRecommendations(preferences: Preferences): SmartRecommendation[] {
    const recommendations: SmartRecommendation[] = [];

    // Rule 1: If data sharing is enabled, suggest comprehensive tracking
    if (preferences.dataSharing) {
      if (!preferences.preferredMetrics.includes('heartRate')) {
        recommendations.push({
          id: 'rec-1',
          title: 'Enable Heart Rate Monitoring',
          description: 'Track your heart rate for better cardiovascular insights',
          metric: 'heartRate',
          priority: 'high',
        });
      }

      if (!preferences.preferredMetrics.includes('sleep')) {
        recommendations.push({
          id: 'rec-2',
          title: 'Track Sleep Patterns',
          description: 'Monitor sleep quality for comprehensive health data',
          metric: 'sleep',
          priority: 'medium',
        });
      }
    }

    // Rule 2: Optimize notification frequency
    if (preferences.pushNotifications && preferences.reminderFrequency === 'hourly') {
      recommendations.push({
        id: 'rec-3',
        title: 'Adjust Reminder Frequency',
        description: 'Consider daily reminders to reduce notification fatigue',
        metric: 'notifications',
        priority: 'low',
      });
    }

    // Rule 3: Multi-channel notifications
    if (preferences.pushNotifications && !preferences.emailNotifications) {
      recommendations.push({
        id: 'rec-4',
        title: 'Enable Email Notifications',
        description: 'Receive important health summaries via email',
        metric: 'email',
        priority: 'medium',
      });
    }

    // Rule 4: Missing key metrics
    const essentialMetrics = ['steps', 'heartRate', 'sleep', 'weight'];
    const missingMetrics = essentialMetrics.filter(
      m => !preferences.preferredMetrics.includes(m)
    );

    if (missingMetrics.length > 2) {
      recommendations.push({
        id: 'rec-5',
        title: 'Complete Your Health Profile',
        description: `Add ${missingMetrics.length} more metrics for better insights`,
        metric: 'profile',
        priority: 'high',
      });
    }

    return recommendations.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 };
      return priority[b.priority] - priority[a.priority];
});
}
// Analyze user behavior and suggest optimal settings
analyzeUsagePattern(preferences: Preferences, activityData?: any): string[] {
const insights: string[] = [];
// Check notification effectiveness
if (preferences.pushNotifications && preferences.emailNotifications && preferences.smsNotifications) {
  insights.push('You have all notification channels enabled. Consider keeping only the most effective ones to reduce notification fatigue.');
}

// Data sharing insights
if (preferences.dataSharing) {
  insights.push('Thank you for contributing to health research! Your anonymized data helps improve health outcomes.');
} else {
  insights.push('Enable data sharing to unlock personalized health insights and recommendations.');
}

// Reminder frequency optimization
const frequencyMap = {
  hourly: 'Very frequent reminders might cause interruptions',
  daily: 'Daily reminders are optimal for most users',
  weekly: 'Weekly reminders might not be enough for daily health tracking'
};
insights.push(frequencyMap[preferences.reminderFrequency]);

return insights;
}
// Calculate health profile completeness score
calculateCompletionScore(preferences: Preferences): number {
let score = 0;
const maxScore = 100;
// Metrics tracking (40 points)
const essentialMetrics = ['steps', 'heartRate', 'sleep', 'weight', 'bloodPressure'];
const metricsScore = (preferences.preferredMetrics.length / essentialMetrics.length) * 40;
score += Math.min(metricsScore, 40);

// Notification setup (30 points)
if (preferences.pushNotifications) score += 15;
if (preferences.emailNotifications || preferences.smsNotifications) score += 15;

// Data sharing (20 points)
if (preferences.dataSharing) score += 20;

// Reminder frequency configured (10 points)
if (preferences.reminderFrequency) score += 10;

return Math.round(score);
}
}
export default new RecommendationEngine();
