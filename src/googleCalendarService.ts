// Google Calendar Integration Service
export const googleCalendarService = {
  // Initialize Google Calendar API
  initGoogleCalendar: async (accessToken: string) => {
    try {
      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const calendar = await response.json();
      console.log('✅ Google Calendar connected:', calendar.summary);
      return calendar;
    } catch (error) {
      console.error('❌ Error connecting to Google Calendar:', error);
      return null;
    }
  },

  // Add task to Google Calendar as event
  addTaskToCalendar: async (accessToken: string, task: any) => {
    try {
      const event = {
        summary: `📋 ${task.title}`,
        description: `Priority: ${task.priority}\nCategory: ${task.category}`,
        start: {
          dateTime: new Date().toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        end: {
          dateTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        colorId: task.priority === 'High' ? '1' : task.priority === 'Medium' ? '2' : '3',
      };

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      const result = await response.json();
      console.log('✅ Task added to Google Calendar:', result.id);
      return result;
    } catch (error) {
      console.error('❌ Error adding task to calendar:', error);
      return null;
    }
  },

  // Add class to Google Calendar
  addClassToCalendar: async (accessToken: string, classItem: any) => {
    try {
      const dayMap: any = {
        Monday: 1,
        Tuesday: 2,
        Wednesday: 3,
        Thursday: 4,
        Friday: 5,
        Saturday: 6,
      };

      const [startTime, endTime] = classItem.time.split(' - ');
      const today = new Date();
      const daysUntilClass = (dayMap[classItem.day] - today.getDay() + 7) % 7;
      const classDate = new Date(today.getTime() + daysUntilClass * 24 * 60 * 60 * 1000);

      const [startHour, startMin] = startTime.split(':');
      const [endHour, endMin] = endTime.split(':');

      const startDateTime = new Date(classDate);
      startDateTime.setHours(parseInt(startHour), parseInt(startMin), 0);

      const endDateTime = new Date(classDate);
      endDateTime.setHours(parseInt(endHour), parseInt(endMin), 0);

      const event = {
        summary: `📚 ${classItem.subject}`,
        description: `Faculty: ${classItem.faculty}\nLocation: ${classItem.location}`,
        location: classItem.location,
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: 'Asia/Kolkata',
        },
        colorId: '4', // Green for classes
        recurrence: ['RRULE:FREQ=WEEKLY;BYDAY=' + classItem.day.substring(0, 2).toUpperCase()],
      };

      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });

      const result = await response.json();
      console.log('✅ Class added to Google Calendar:', result.id);
      return result;
    } catch (error) {
      console.error('❌ Error adding class to calendar:', error);
      return null;
    }
  },

  // Get events from Google Calendar
  getCalendarEvents: async (accessToken: string) => {
    try {
      const response = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=10&orderBy=startTime&singleEvents=true',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      console.log('✅ Calendar events fetched:', data.items?.length || 0);
      return data.items || [];
    } catch (error) {
      console.error('❌ Error fetching calendar events:', error);
      return [];
    }
  },
};

