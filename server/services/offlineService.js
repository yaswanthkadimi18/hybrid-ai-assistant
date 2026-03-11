class OfflineService {
    constructor() {
        this.commands = {
            time: this.getTime,
            date: this.getDate,
            weather: this.getWeather,
            calculate: this.calculate,
            reminder: this.setReminder,
            alarm: this.setAlarm
        };
    }

    async processCommand(message, user) {
        const lowerMessage = message.toLowerCase();

        // Check for time command
        if (lowerMessage.includes('time')) {
            return this.getTime();
        }

        // Check for date command
        if (lowerMessage.includes('date')) {
            return this.getDate();
        }

        // Check for calculation
        if (lowerMessage.includes('calculate') || lowerMessage.includes('what is')) {
            return this.calculate(message);
        }

        // Check for weather (simplified)
        if (lowerMessage.includes('weather')) {
            return this.getWeather();
        }

        // Check for reminders
        if (lowerMessage.includes('remind') || lowerMessage.includes('reminder')) {
            return this.setReminder(message, user);
        }

        // Check for alarms
        if (lowerMessage.includes('alarm')) {
            return this.setAlarm(message);
        }

        // Check for basic queries
        if (this.isBasicQuery(lowerMessage)) {
            return this.handleBasicQuery(lowerMessage);
        }

        // If no offline command matches, return null to use online AI
        return null;
    }

    getTime() {
        const now = new Date();
        return `The current time is ${now.toLocaleTimeString()}.`;
    }

    getDate() {
        const now = new Date();
        return `Today is ${now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })}.`;
    }

    getWeather() {
        return "I'm unable to fetch weather data without an internet connection. Please connect to the internet for weather updates.";
    }

    calculate(expression) {
        try {
            // Simple calculation extraction
            const numbers = expression.match(/\d+[\+\-\*\/]\d+/g);
            if (numbers && numbers[0]) {
                const result = eval(numbers[0]);
                return `The result is ${result}.`;
            }
        } catch (e) {
            console.error('Calculation error:', e);
        }
        return "I couldn't perform that calculation. Please try again with a simpler expression.";
    }

    setReminder(message, user) {
        // In a real implementation, you'd store this in the database
        return "I'll help you set a reminder when you're back online. For now, I'll remember it locally.";
    }

    setAlarm(message) {
        return "I'll set that alarm for you when we're connected to the internet.";
    }

    isBasicQuery(message) {
        const basicQueries = [
            'hello', 'hi', 'hey',
            'who are you', 'what can you do',
            'help', 'thank you', 'thanks'
        ];
        return basicQueries.some(query => message.includes(query));
    }

    handleBasicQuery(message) {
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            return "Hello! I'm ANVI, your personal AI assistant. How can I help you today?";
        }
        if (message.includes('who are you')) {
            return "I'm ANVI (Artificial Neural Voice Interface), your personal AI assistant inspired by JARVIS from Iron Man. I can help you with various tasks, answer questions, and have conversations with you.";
        }
        if (message.includes('what can you do')) {
            return "I can help you with time and date queries, simple calculations, set reminders and alarms, answer questions (when online), and have friendly conversations. Just ask me anything!";
        }
        if (message.includes('help')) {
            return "I'm here to help! You can ask me about the time, date, weather, set reminders, or just chat with me. If I need an internet connection, I'll let you know.";
        }
        if (message.includes('thank')) {
            return "You're welcome! It's my pleasure to help. Is there anything else you'd like to know?";
        }
        return null;
    }
}

module.exports = new OfflineService();