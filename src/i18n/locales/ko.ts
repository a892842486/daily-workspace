const ko = {
    common: { today: '오늘', cancel: '취소', confirm: '확인' },
    navigation: {
        workspace: '작업 공간', calendar: '달력', settings: '설정',
        stopwatch: '스톱워치', countdown: '카운트다운', pomodoro: '여유로운 포모도로',
    },
    workspaceTabs: { tasks: '할 일', notes: '자유 메모' },
    settings: {
        language: '언어',
        timer: {
            title: '타이머', hideStopwatch: '스톱워치 숨기기',
            hideCountdown: '카운트다운 숨기기',
            hiddenDescription: '숨기면 탐색 메뉴에서 버튼이 제거되고 타이머가 초기화됩니다.',
        },
        appearance: { title: '모양', fonts: '글꼴', fontPreview: '오늘도 천천히 하나씩 완료해요.' },
        themes: {
            shaoXiancao: '선초 젤리', blackSesame: '검은깨', blueberry: '블루베리',
            mungBean: '녹두', mulberry: '오디', milk: '우유', hojicha: '호지차',
            milkTea: '밀크티', matcha: '말차', taro: '토란', taiwan: '대만',
            japan: '일본', tainan: '타이난', bubbleTea: '버블티', capybara: '카피바라',
        },
        fontNames: {
            system: '시스템 기본값', notoSans: 'Noto Sans', notoSerif: 'Noto Serif',
            openHuninn: 'jf open 粉圓', gensenRounded: 'GenSenRounded', iansui: 'Iansui',
            jasonHandwriting1: 'Jason 손글씨 1', jasonHandwriting6: 'Jason 손글씨 6',
            jasonHandwriting7: 'Jason 손글씨 7', chenyuLuoyan: 'ChenYu Luoyan',
        },
        dailyReset: {
            title: '일일 체크 초기화 시간',
            description: '매일 {{hour}}:00에 체크 상태를 자동으로 초기화하며 항목은 유지됩니다.',
        },
        dateTime: {
            title: '날짜 및 시간', showDateTime: '오른쪽 상단에 날짜와 시간 표시',
            displayItems: { title: '표시 항목', year: '연도', monthDay: '월/일', week: '요일', time: '시간' },
            dateFormat: '날짜 형식',
            dateFormats: { slash: '슬래시 형식', chinese: '연/월/일 형식', reverse: '일/월/연 형식' },
            weekFormat: '요일 형식',
            weekFormats: { short: '짧게', week: '주', full: '전체', english: '영어 약어', japanese: '일본어 요일' },
            timeFormat: '시간 형식',
            timeFormats: { casual: '일상 표현', chinese: '오전/오후', english: 'AM / PM', format24: '24시간제' },
            padHour: '시각 앞에 0 표시', restoreDefaults: '기본값 복원',
            focusPreview: { duration: '50분', task: 'Daily Workspace 개발' },
        },
    },
    pomodoro: {
        minutes: '분', seconds: '초',
        presets: { active: '활동', classic: '클래식', immersion: '몰입' },
        modes: { focus: '집중', shortBreak: '짧은 휴식', longBreak: '긴 휴식' },
        sound: {
            enabled: '타이머 종료 알림음', sound: '알림음', volume: '음량', alertMode: '알림 방식',
            ringCount: '{{count}}회 울림', ring10Seconds: '10초 동안 울림',
            ring30Seconds: '30초 동안 울림', preview: '미리 듣기',
            sounds: {
                soft: '부드러운 두 음', bell: '부드러운 종소리', beep: '선명한 전자음',
                success: '경쾌한 완료음', wood: '목탁 소리', chime: '풍경 소리',
                drop: '물방울', digital: '디지털 알람', morning: '아침 햇살', zen: '선 명상 종소리',
            },
        },
        controls: {
            settings: '타이머 설정', reset: '초기화', start: '시작', pause: '일시 정지',
            resume: '계속', stopAlert: '알림 중지', skip: '건너뛰기',
        },
        note: { placeholder: '이번에는 무엇에 집중했나요?', label: '이번 집중 내용' },
        summary: { title: '오늘의 집중 결과', totalFocus: '누적 집중 {{hours}}시간 {{minutes}}분' },
    },
    dailyChecklist: {
        title: '일일 체크', add: '체크 항목 추가',
        deleteConfirm: '이 체크 항목을 삭제하시겠습니까?', dragSort: '드래그하여 정렬', deleteItem: '체크 항목 삭제',
    },
    workHistory: {
        title: '활동 기록', todayTitle: '오늘의 활동 기록', recordCount: '{{count}}개',
        dailyTitlePlaceholder: '오늘 한 일을 한 문장으로 적어 보세요', dailyTitleLabel: '일일 제목',
        addFocus: '집중 기록 추가', addEvent: '생활 기록', focusTime: '시작 시간', eventTime: '기록 시간',
        focusMinutes: '집중 시간(분)', focusNotePlaceholder: '집중 내용(선택 사항)', focusNoteLabel: '집중 내용',
        eventPlaceholder: '무슨 일이 있었나요?', eventLabel: '생활 기록 내용', cancel: '취소',
        addRecord: '기록 추가', empty: '활동 기록이 없습니다', editTime: '기록 시간 수정',
        focusDuration: '{{minutes}}분', deleteFocus: '집중 기록 삭제', recordContent: '기록 내용',
        deleteRecord: '기록 삭제', deleteTaskConfirm: '이 할 일을 삭제하시겠습니까?',
        deleteEventConfirm: '이 생활 기록을 삭제하시겠습니까?', futureTimeError: '기록 시간은 현재 시간보다 늦을 수 없습니다.',
    },
    kanban: {
        addTask: '작업 추가',
        statuses: { todo: '할 일', inProgress: '진행 중', completed: '완료' },
        deleteConfirm: '이 작업을 삭제하시겠습니까?', deleteTask: '작업 삭제',
    },
    freeNotes: {
        addNote: '메모 추가', deleteConfirm: '이 메모를 삭제하시겠습니까?', size: '메모 크기',
        sizes: { small: '작게', medium: '보통', large: '크게' },
        dragSort: '메모를 길게 눌러 드래그하여 정렬', draggable: '드래그하여 정렬 가능',
        deleteNote: '메모 삭제', content: '메모 내용',
    },
    calendar: {
        monthTitle: '{{year}}년 {{month}}월', previousMonth: '지난달', nextMonth: '다음 달', today: '오늘',
        weekdays: { monday: '월', tuesday: '화', wednesday: '수', thursday: '목', friday: '금', saturday: '토', sunday: '일' },
    },
    stopwatch: { reset: '초기화', start: '시작', pause: '일시 정지', resume: '계속' },
    countdown: {
        editTime: '눌러서 시간 편집', editPresets: '프리셋 시간 편집',
        finishEditingPresets: '프리셋 편집 완료', reset: '초기화', start: '시작',
        pause: '일시 정지', resume: '계속', stopAlert: '알림 중지', deletePreset: '삭제',
        showHours: '시간 표시', timerEndSound: '타이머 종료 알림음', sound: '알림음',
        volume: '음량', alertMode: '알림 방식', ringCount: '{{count}}회 울림',
        ring10Seconds: '10초 동안 울림', ring30Seconds: '30초 동안 울림',
        preview: '미리 듣기', addCountdown: '카운트다운 추가', add: '추가', cancel: '취소',
        units: { hours: '시간', minutes: '분', seconds: '초' },
        duration: { hours: '{{count}}시간', minutes: '{{count}}분', minutesOnly: '{{count}}분', seconds: '{{count}}초' },
    },
    dateTime: {
        casualPeriods: {
            lateNight: '한밤중', earlyMorning: '새벽', morning: '아침',
            noon: '정오', afternoon: '오후', evening: '저녁',
        },
    },
}

export default ko
