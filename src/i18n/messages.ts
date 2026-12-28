export type Language = 'th' | 'en';

export const LOCALES: Record<Language, 'th-TH' | 'en-US'> = { th: 'th-TH', en: 'en-US' };

const en = {
  switchLanguage: 'เปลี่ยนเป็นภาษาไทย',
  settings: 'Settings',
  close: 'Close',
  undo: 'Undo',
  delete: 'Delete',
  save: 'Save',
  cancel: 'Cancel',

  header: {
    allDone: 'Nothing left to do',
    noneDueToday: (later: number) => `Nothing due today, ${later} for later`,
    overdue: (n: number) => `${n} overdue`,
    dueToday: (n: number) => `${n} due today`,
  },

  mascot: {
    names: { robot: 'AI Companion', cat: 'Milo the Cat', dog: 'Hachi the Shiba' },
    open: 'Ask the AI Mascot Companion',
    ask: 'Ask',
    askLong: 'Ask me to add or plan tasks',
    sleeping: 'Zzz... Resting',
    lounging: (name: string) => `${name} is chilling`,
    celebrating: 'Awesome job! 🎉',
    overdue: 'Don’t forget overdue tasks!',
    thinking: 'Thinking...',
    talking: 'Let’s chat!',
  },

  dates: {
    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    pick: 'Pick date',
    label: 'Due date',
    pickLabel: 'Pick due date',
    remove: 'Remove due date',
  },

  priority: {
    label: 'Priority',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    describe: (level: string) => `${level} priority`,
  },

  tasks: {
    newTask: 'New task',
    placeholder: 'Add a task',
    add: 'Add task',
    title: 'Task title',
    markComplete: (title: string) => `Mark complete: ${title}`,
    markIncomplete: (title: string) => `Mark incomplete: ${title}`,
    deleteTask: (title: string) => `Delete task: ${title}`,
    clearCompleted: 'Clear completed',
    completedOne: (title: string) => `Completed “${title}”`,
    deletedOne: (title: string) => `Deleted “${title}”`,
    deletedMany: (n: number) => `Deleted ${n} tasks`,
  },

  filters: { label: 'Show tasks', all: 'All', active: 'Active', completed: 'Completed' },

  groups: {
    overdue: 'Overdue',
    today: 'Today',
    upcoming: 'Upcoming',
    someday: 'No date',
    completed: 'Completed',
  },

  empty: {
    all: { title: 'Your list is empty', hint: 'Type a task above and press Enter to save it.' },
    active: { title: 'Everything is done', hint: 'Add another task when something comes up.' },
    completed: { title: 'Nothing completed yet', hint: 'Tasks you tick off are kept here.' },
  },

  chat: {
    label: 'AI Chat Assistant Drawer',
    title: 'AI Task Assistant',
    greeting:
      "Hi! I'm your AI task assistant. You can tell me to add, complete, delete, or organize tasks, or ask me for planning guidance.",
    suggestions: [
      'Add high-priority task to submit report by tomorrow',
      'What tasks are overdue?',
      'Clear all completed tasks',
    ],
    mute: 'Mute voice audio',
    unmute: 'Unmute voice audio',
    openSettings: 'Open Settings',
    closeChat: 'Close Chat Drawer',
    switcher: 'Character Switcher',
    characters: { robot: 'Bot', cat: 'Cat', dog: 'Dog' },
    thinking: 'Thinking...',
    keyTitle: 'API key required',
    keyBody: (provider: string) =>
      `Connect your ${provider} API key to enable AI task management.`,
    keyAction: 'Configure in Settings',
    message: 'Message',
    placeholder: 'Ask me to add, complete...',
    listening: 'Listening...',
    startVoice: 'Start voice input',
    stopVoice: 'Stop voice input',
    send: 'Send message',
  },

  ai: {
    replyLanguage: 'English',
    keyMissing: 'API key is missing. Please configure your API key in Settings.',
    done: 'Done!',
    noResponse: 'No response received.',
    failed: 'Failed to communicate with AI provider.',
    noTitle: 'Skipped a task without a title',
    notFound: 'That task is no longer on the list',
    error: (message: string) => `Error: ${message}`,
    created: (title: string, priority?: string) =>
      `Created task: ${title}${priority ? ` [${priority}]` : ''}`,
    updated: (task: string, changes: string) =>
      `Updated task: ${task}${changes ? ` (${changes})` : ''}`,
    deleted: (task: string) => `Deleted task: ${task}`,
    cleared: 'Cleared completed tasks',
    unknown: (name: string) => `Executed unknown action: ${name}`,
    changes: {
      completed: 'completed',
      active: 'active',
      renamed: (title: string) => `renamed to "${title}"`,
      priority: (level: string) => `priority: ${level}`,
      due: (date: string) => `due: ${date}`,
    },
  },

  apiErrors: {
    badKey: 'The API key was not accepted. Check it in Settings.',
    noModel: 'This model is not available. Choose another one in Settings.',
    tooMany: 'The usage limit was reached. Wait a moment, then try again.',
    down: (provider: string) => `${provider} is having problems. Try again shortly.`,
    other: (provider: string, status: number) => `${provider} error (${status})`,
    offline: 'Could not connect. Check your internet connection, then try again.',
  },

  voice: {
    unsupported: 'Speech recognition not supported in this browser.',
    generic: 'Voice recognition error',
    denied: 'Microphone access denied. Please enable microphone permissions in your browser.',
    noSpeech: 'No speech detected. Please try speaking closer to the microphone.',
    other: (code: string) => `Voice error: ${code}`,
    startFailed: 'Failed to start microphone.',
    noThaiVoice:
      'No Thai voice is installed on this device. Install the Thai speech pack in your system settings.',
  },

  settingsPanel: {
    title: 'AI Settings',
    subtitle: 'API keys and preferences are stored strictly in your browser.',
    closeDialog: 'Close dialog',
    companion: 'Companion',
    characters: { robot: 'Robot', cat: 'Milo', dog: 'Hachi' },
    provider: 'AI provider',
    keyLabel: (provider: string) => `${provider} API key`,
    getKey: 'Get API key',
    keyPlaceholder: (example: string) => `Enter API key (${example})`,
    toggleKey: 'Toggle key visibility',
    test: 'Test connection',
    testing: 'Testing...',
    model: 'Model',
    recommended: 'Recommended',
    readAloud: 'Read replies aloud',
    toggleVoice: 'Toggle voice audio',
    voiceLanguage: 'Voice language',
    thai: 'Thai',
    english: 'English',
    saveSettings: 'Save settings',
    keyRequired: 'API key is required',
    connected: (provider: string) => `Connected successfully to ${provider}!`,
  },
};

export type Messages = typeof en;

const th: Messages = {
  switchLanguage: 'Switch to English (EN)',
  settings: 'ตั้งค่า',
  close: 'ปิด',
  undo: 'เลิกทำ',
  delete: 'ลบ',
  save: 'บันทึก',
  cancel: 'ยกเลิก',

  // Non-breaking spaces keep each count with its unit when the phone header wraps.
  header: {
    allDone: 'ไม่มีงานค้างแล้ว',
    noneDueToday: (later) => `วันนี้ไม่มีงาน เหลือไว้ทำภายหลัง ${later} งาน`,
    overdue: (n) => `เลยกำหนด\u00a0${n}\u00a0งาน`,
    dueToday: (n) => `วันนี้\u00a0${n}\u00a0งาน`,
  },

  mascot: {
    names: { robot: 'ผู้ช่วย AI', cat: 'ไมโล แมวส้ม', dog: 'ฮาจิ ชิบะ' },
    open: 'ถามผู้ช่วย AI',
    ask: 'ถาม',
    askLong: 'ให้ช่วยเพิ่มหรือวางแผนงาน',
    sleeping: 'Zzz... พักสายตาอยู่',
    lounging: (name) => `${name}กำลังนั่งเล่น`,
    celebrating: 'เก่งมาก! 🎉',
    overdue: 'อย่าลืมงานที่เลยกำหนดนะ',
    thinking: 'กำลังคิด...',
    talking: 'มาคุยกัน!',
  },

  dates: {
    today: 'วันนี้',
    tomorrow: 'พรุ่งนี้',
    yesterday: 'เมื่อวาน',
    pick: 'เลือกวัน',
    label: 'กำหนดส่ง',
    pickLabel: 'เลือกวันกำหนดส่ง',
    remove: 'เอาวันกำหนดส่งออก',
  },

  priority: {
    label: 'ความสำคัญ',
    low: 'ต่ำ',
    medium: 'กลาง',
    high: 'สูง',
    describe: (level) => `ความสำคัญ${level}`,
  },

  tasks: {
    newTask: 'งานใหม่',
    placeholder: 'เพิ่มงาน',
    add: 'เพิ่มงาน',
    title: 'ชื่องาน',
    markComplete: (title) => `ทำเสร็จแล้ว: ${title}`,
    markIncomplete: (title) => `ยังไม่เสร็จ: ${title}`,
    deleteTask: (title) => `ลบงาน: ${title}`,
    clearCompleted: 'ล้างงานที่เสร็จแล้ว',
    completedOne: (title) => `เสร็จแล้ว “${title}”`,
    deletedOne: (title) => `ลบแล้ว “${title}”`,
    deletedMany: (n) => `ลบแล้ว ${n} งาน`,
  },

  filters: { label: 'เลือกงานที่แสดง', all: 'ทั้งหมด', active: 'ยังไม่เสร็จ', completed: 'เสร็จแล้ว' },

  groups: {
    overdue: 'เลยกำหนด',
    today: 'วันนี้',
    upcoming: 'เร็ว ๆ นี้',
    someday: 'ไม่มีกำหนด',
    completed: 'เสร็จแล้ว',
  },

  empty: {
    all: { title: 'ยังไม่มีงานในรายการ', hint: 'พิมพ์งานด้านบนแล้วกด Enter เพื่อบันทึก' },
    active: { title: 'ทำเสร็จหมดแล้ว', hint: 'มีงานใหม่เมื่อไหร่ค่อยเพิ่มได้เลย' },
    completed: { title: 'ยังไม่มีงานที่เสร็จ', hint: 'งานที่ติ๊กว่าเสร็จจะเก็บไว้ที่นี่' },
  },

  chat: {
    label: 'แชตกับผู้ช่วย AI',
    title: 'ผู้ช่วยจัดการงาน',
    greeting:
      'สวัสดี! เราเป็นผู้ช่วยจัดการงานของคุณ บอกให้เพิ่ม ทำเสร็จ ลบ หรือจัดระเบียบงานได้เลย หรือจะให้ช่วยวางแผนก็ได้',
    suggestions: [
      'เพิ่มงานส่งรายงานภายในพรุ่งนี้ ความสำคัญสูง',
      'มีงานอะไรเลยกำหนดบ้าง',
      'ล้างงานที่เสร็จแล้วทั้งหมด',
    ],
    mute: 'ปิดเสียงพูด',
    unmute: 'เปิดเสียงพูด',
    openSettings: 'เปิดการตั้งค่า',
    closeChat: 'ปิดแชต',
    switcher: 'เลือกตัวละคร',
    characters: { robot: 'หุ่นยนต์', cat: 'แมว', dog: 'หมา' },
    thinking: 'กำลังคิด...',
    keyTitle: 'ต้องใช้ API key',
    keyBody: (provider) => `ใส่ API key ของ ${provider} เพื่อให้ผู้ช่วย AI จัดการงานให้ได้`,
    keyAction: 'ไปที่การตั้งค่า',
    message: 'ข้อความ',
    placeholder: 'บอกให้ช่วยจัดการงาน...',
    listening: 'กำลังฟัง...',
    startVoice: 'พูดเพื่อพิมพ์',
    stopVoice: 'หยุดฟัง',
    send: 'ส่งข้อความ',
  },

  ai: {
    replyLanguage: 'Thai',
    keyMissing: 'ยังไม่มี API key ใส่ได้ที่หน้าตั้งค่า',
    done: 'เรียบร้อย!',
    noResponse: 'ไม่ได้รับคำตอบจาก AI ลองส่งอีกครั้ง',
    failed: 'ติดต่อผู้ให้บริการ AI ไม่ได้',
    noTitle: 'ข้ามงานที่ไม่มีชื่อ',
    notFound: 'ไม่พบงานนี้ในรายการแล้ว',
    error: (message) => `เกิดข้อผิดพลาด: ${message}`,
    created: (title, priority) => `เพิ่มงาน: ${title}${priority ? ` [${priority}]` : ''}`,
    updated: (task, changes) => `แก้ไขงาน: ${task}${changes ? ` (${changes})` : ''}`,
    deleted: (task) => `ลบงาน: ${task}`,
    cleared: 'ล้างงานที่เสร็จแล้ว',
    unknown: (name) => `ทำคำสั่งที่ไม่รู้จัก: ${name}`,
    changes: {
      completed: 'เสร็จแล้ว',
      active: 'ยังไม่เสร็จ',
      renamed: (title) => `เปลี่ยนชื่อเป็น "${title}"`,
      priority: (level) => `ความสำคัญ: ${level}`,
      due: (date) => `กำหนดส่ง: ${date}`,
    },
  },

  apiErrors: {
    badKey: 'API key ใช้ไม่ได้ ตรวจอีกครั้งที่หน้าตั้งค่า',
    noModel: 'โมเดลนี้ใช้ไม่ได้ เลือกโมเดลอื่นที่หน้าตั้งค่า',
    tooMany: 'ใช้งานครบโควตาแล้ว รอสักครู่แล้วลองอีกครั้ง',
    down: (provider) => `${provider} ขัดข้องอยู่ ลองอีกครั้งในอีกสักครู่`,
    other: (provider, status) => `${provider} แจ้งข้อผิดพลาด (${status})`,
    offline: 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง',
  },

  voice: {
    unsupported: 'เบราว์เซอร์นี้ไม่รองรับการพูดเพื่อพิมพ์',
    generic: 'รับเสียงไม่สำเร็จ ลองอีกครั้ง',
    denied: 'ใช้ไมโครโฟนไม่ได้ เปิดสิทธิ์ไมโครโฟนในเบราว์เซอร์ก่อน',
    noSpeech: 'ไม่ได้ยินเสียงพูด ลองพูดใกล้ไมโครโฟนขึ้นอีก',
    other: (code) => `รับเสียงไม่สำเร็จ: ${code}`,
    startFailed: 'เปิดไมโครโฟนไม่สำเร็จ',
    noThaiVoice: 'เครื่องนี้ไม่มีเสียงพูดภาษาไทย ติดตั้ง Thai speech pack ได้ในการตั้งค่าระบบ',
  },

  settingsPanel: {
    title: 'ตั้งค่า AI',
    subtitle: 'API key และการตั้งค่าเก็บอยู่ในเบราว์เซอร์ของคุณเท่านั้น',
    closeDialog: 'ปิดหน้าต่าง',
    companion: 'ตัวละคร',
    characters: { robot: 'โรบอต', cat: 'ไมโล', dog: 'ฮาจิ' },
    provider: 'ผู้ให้บริการ AI',
    keyLabel: (provider) => `API key ของ ${provider}`,
    getKey: 'ขอ API key',
    keyPlaceholder: (example) => `ใส่ API key (${example})`,
    toggleKey: 'แสดงหรือซ่อน API key',
    test: 'ทดสอบการเชื่อมต่อ',
    testing: 'กำลังทดสอบ...',
    model: 'โมเดล',
    recommended: 'แนะนำ',
    readAloud: 'อ่านคำตอบออกเสียง',
    toggleVoice: 'เปิดหรือปิดเสียงพูด',
    voiceLanguage: 'ภาษาเสียงพูด',
    thai: 'ไทย',
    english: 'อังกฤษ',
    saveSettings: 'บันทึกการตั้งค่า',
    keyRequired: 'ใส่ API key ก่อนทดสอบ',
    connected: (provider) => `เชื่อมต่อ ${provider} สำเร็จ`,
  },
};

export const MESSAGES: Record<Language, Messages> = { th, en };
