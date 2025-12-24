export const EventType = {
  Regular: 0,
  SpeakingEvent: 1,
  MasterClass: 2,
  SportClubEvent: 3
};

export const EventTypeReverse = {
  0: 'Regular',
  1: 'SpeakingEvent',
  2: 'MasterClass',
  3: 'SportClubEvent'
};

export const eventTypeOptions = [
  { value: 'Regular', label: 'Regular Event', enumValue: 0, description: 'Standard hands-on workshops, training sessions, and practical skills development' },
  { value: 'SpeakingEvent', label: 'Speaking Event', enumValue: 1, description: 'Academic talks, research presentations, lectures, and educational sessions' },
  { value: 'MasterClass', label: 'Master Class', enumValue: 2, description: 'Professional networking, industry insights, and keynote presentations' },
  { value: 'SportClubEvent', label: 'Sport Club Event', enumValue: 3, description: 'Coding, programming, innovation, and tech-focused activities' }
];

// Helper function to get enum value from string
export const getEventTypeEnum = (typeString) => {
  return EventType[typeString] !== undefined ? EventType[typeString] : EventType.Regular;
};

// Helper function to get string from enum value
export const getEventTypeString = (typeEnum) => {
  return EventTypeReverse[typeEnum] || 'Regular';
};