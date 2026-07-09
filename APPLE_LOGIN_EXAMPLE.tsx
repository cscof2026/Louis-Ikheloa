// 🍎 APPLE iOS LIQUID GLASS - LOGIN PAGE EXAMPLE
// This is a reference implementation showing the perfected Apple design
// Copy this styling pattern to your actual App.tsx renderLogin function

const renderLogin = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#007AFF] to-[#0051D5] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blur circles */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo/Header with glass effect */}
        <div className="text-center mb-8">
          <div className="glass w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <IOSIcon icon={FileText} className="w-12 h-12 text-[#007AFF]" filled />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            Project Supervision
          </h1>
          <p className="text-white/80">UNIBEN Computer Science Department</p>
        </div>

        {/* Login Card with liquid glass */}
        <div className="glass-card rounded-[2rem] p-6 backdrop-blur-xl">
          {/* Role Toggle with iOS segmented control style */}
          <div className="glass-button rounded-2xl p-1 mb-6">
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => setLoginType('student')}
                className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  loginType === 'student'
                    ? 'bg-[#007AFF] text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => setLoginType('supervisor')}
                className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  loginType === 'supervisor'
                    ? 'bg-[#007AFF] text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Supervisor
              </button>
              <button
                onClick={() => setLoginType('admin')}
                className={`py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  loginType === 'admin'
                    ? 'bg-[#007AFF] text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          <form onSubmit={handleLogin}>
            {loginType === 'student' && (
              <>
                {/* Student Type Toggle */}
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Student Type</label>
                  <div className="glass-button rounded-2xl p-1">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setStudentType('project')}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          studentType === 'project'
                            ? 'bg-[#007AFF] text-white shadow-md'
                            : 'text-gray-600'
                        }`}
                      >
                        Project Student
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudentType('seminar')}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          studentType === 'seminar'
                            ? 'bg-[#AF52DE] text-white shadow-md'
                            : 'text-gray-600'
                        }`}
                      >
                        Seminar Student
                      </button>
                    </div>
                  </div>
                </div>

                {/* Student ID Input with glass effect */}
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Student ID</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                      <IOSIcon icon={User} className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="PSC2200000"
                      className="w-full pl-12 pr-4 py-3.5 glass-button rounded-2xl border-none focus:outline-none focus:ring-2 focus:ring-[#007AFF]/50 text-gray-900 placeholder:text-gray-400 font-medium"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginType === 'admin' && (
              <>
                {/* Admin Email */}
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Admin Email</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                      <IOSIcon icon={Mail} className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@uniben.edu"
                      className="w-full pl-12 pr-4 py-3.5 glass-button rounded-2xl border-none focus:outline-none focus:ring-2 focus:ring-[#007AFF]/50 text-gray-900 placeholder:text-gray-400 font-medium"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {loginType === 'supervisor' && (
              <>
                {/* Supervisor Email */}
                <div className="mb-4">
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">Email Address</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                      <IOSIcon icon={Mail} className="w-5 h-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="supervisor@uniben.edu"
                      className="w-full pl-12 pr-4 py-3.5 glass-button rounded-2xl border-none focus:outline-none focus:ring-2 focus:ring-[#007AFF]/50 text-gray-900 placeholder:text-gray-400 font-medium"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Password Input */}
            <div className="mb-4">
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Password</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <IOSIcon icon={Lock} className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-4 py-3.5 glass-button rounded-2xl border-none focus:outline-none focus:ring-2 focus:ring-[#007AFF]/50 text-gray-900 placeholder:text-gray-400 font-medium"
                  required
                />
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" className="w-4 h-4 rounded-md accent-[#007AFF]" />
                <span className="font-medium">Remember me</span>
              </label>
              <button type="button" className="text-sm text-[#007AFF] font-semibold hover:text-[#0051D5]">
                Forgot password?
              </button>
            </div>

            {/* Sign In Button with iOS style */}
            <button
              type="submit"
              className="w-full bg-[#007AFF] text-white py-4 rounded-2xl font-semibold shadow-lg shadow-blue-500/40 hover:bg-[#0051D5] active:scale-[0.98] transition-all duration-200"
            >
              Sign In
            </button>
          </form>

          {/* Register Link for Students */}
          {loginType === 'student' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button 
                  onClick={() => { setCurrentPage('register'); setRegStep(1); }} 
                  className="text-[#007AFF] font-semibold hover:text-[#0051D5]"
                >
                  Register here
                </button>
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-white/70 text-sm font-medium">
            © 2025 UNIBEN CS Department. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

// 🎨 DASHBOARD CARD EXAMPLE with Apple Glass
const DashboardCardExample = () => {
  return (
    <div className="glass-card rounded-3xl p-5 hover:scale-[1.02] transition-transform duration-200">
      <div className="flex items-center gap-3 mb-3">
        {/* Icon with gradient background */}
        <div className="w-12 h-12 bg-gradient-to-br from-[#007AFF] to-[#0051D5] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
          <IOSIcon icon={Users} className="w-6 h-6 text-white" filled />
        </div>
        {/* Count */}
        <div className="text-3xl font-bold text-gray-900 tracking-tight">42</div>
      </div>
      {/* Label */}
      <div className="text-sm font-semibold text-gray-600">Total Students</div>
      {/* Sub stats */}
      <div className="flex gap-2 mt-3">
        <span className="text-xs bg-[#007AFF]/10 text-[#007AFF] px-2.5 py-1 rounded-full font-semibold">
          28 Project
        </span>
        <span className="text-xs bg-[#AF52DE]/10 text-[#AF52DE] px-2.5 py-1 rounded-full font-semibold">
          14 Seminar
        </span>
      </div>
    </div>
  );
};

// 🎯 ACTION BUTTON EXAMPLE
const ActionButtonExample = () => {
  return (
    <button className="w-full flex items-center gap-3 p-4 glass-button rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200">
      {/* Icon container */}
      <div className="w-10 h-10 bg-gradient-to-br from-[#007AFF] to-[#0051D5] rounded-xl flex items-center justify-center shadow-md">
        <IOSIcon icon={Users} className="w-5 h-5 text-white" />
      </div>
      {/* Label */}
      <span className="text-sm font-semibold text-gray-800 flex-1 text-left">
        Manage Students
      </span>
      {/* Chevron */}
      <IOSIcon icon={ChevronRight} className="w-4 h-4 text-gray-400" />
    </button>
  );
};

// 📱 BOTTOM NAVIGATION with Glass
const BottomNavExample = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  
  return (
    <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/20 safe-area-inset-bottom">
      <div className="flex justify-around items-center px-4 py-2">
        {/* Nav Item */}
        <button
          onClick={() => setCurrentPage('dashboard')}
          className="flex flex-col items-center gap-1 py-2 min-w-[60px] active:scale-95 transition-transform"
        >
          <IOSIcon 
            icon={Home} 
            className={`w-6 h-6 ${currentPage === 'dashboard' ? 'text-[#007AFF]' : 'text-gray-500'}`}
            filled={currentPage === 'dashboard'}
          />
          <span className={`text-xs font-medium ${currentPage === 'dashboard' ? 'text-[#007AFF]' : 'text-gray-500'}`}>
            Dashboard
          </span>
        </button>

        <button
          onClick={() => setCurrentPage('project')}
          className="flex flex-col items-center gap-1 py-2 min-w-[60px] active:scale-95 transition-transform"
        >
          <IOSIcon 
            icon={FileText} 
            className={`w-6 h-6 ${currentPage === 'project' ? 'text-[#007AFF]' : 'text-gray-500'}`}
            filled={currentPage === 'project'}
          />
          <span className={`text-xs font-medium ${currentPage === 'project' ? 'text-[#007AFF]' : 'text-gray-500'}`}>
            Project
          </span>
        </button>

        <button
          onClick={() => setCurrentPage('messages')}
          className="flex flex-col items-center gap-1 py-2 min-w-[60px] active:scale-95 transition-transform"
        >
          <IOSIcon 
            icon={MessageSquare} 
            className={`w-6 h-6 ${currentPage === 'messages' ? 'text-[#007AFF]' : 'text-gray-500'}`}
            filled={currentPage === 'messages'}
          />
          <span className={`text-xs font-medium ${currentPage === 'messages' ? 'text-[#007AFF]' : 'text-gray-500'}`}>
            Messages
          </span>
        </button>

        <button
          onClick={() => setCurrentPage('settings')}
          className="flex flex-col items-center gap-1 py-2 min-w-[60px] active:scale-95 transition-transform"
        >
          <IOSIcon 
            icon={Settings} 
            className={`w-6 h-6 ${currentPage === 'settings' ? 'text-[#007AFF]' : 'text-gray-500'}`}
            filled={currentPage === 'settings'}
          />
          <span className={`text-xs font-medium ${currentPage === 'settings' ? 'text-[#007AFF]' : 'text-gray-500'}`}>
            Settings
          </span>
        </button>
      </div>
    </div>
  );
};

// 💬 MESSAGE BUBBLE EXAMPLE
const MessageBubbleExample = () => {
  return (
    <div className="space-y-3 p-4">
      {/* My message */}
      <div className="flex justify-end">
        <div className="bg-[#007AFF] text-white px-4 py-3 rounded-[1.5rem] rounded-br-md max-w-[75%] shadow-md">
          <p className="text-sm leading-relaxed">Yes sir, I'm almost done with Chapter 3!</p>
          <span className="text-xs opacity-80 mt-1 block">10:30 AM</span>
        </div>
      </div>

      {/* Other's message */}
      <div className="flex justify-start">
        <div className="glass-card px-4 py-3 rounded-[1.5rem] rounded-bl-md max-w-[75%]">
          <p className="text-sm text-gray-900 leading-relaxed">Great! Don't forget the data collection methods.</p>
          <span className="text-xs text-gray-500 mt-1 block">10:32 AM</span>
        </div>
      </div>
    </div>
  );
};

// 📊 PROGRESS BAR EXAMPLE
const ProgressBarExample = ({ progress = 65 }: { progress: number }) => {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
        <span className="text-sm font-bold text-[#007AFF]">{progress}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200/50 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-[#007AFF] to-[#0051D5] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

// 🏷️ STATUS BADGE EXAMPLE
const StatusBadgeExample = ({ status }: { status: 'Approved' | 'Pending' | 'Needs Revision' }) => {
  const styles = {
    'Approved': 'bg-[#34C759] text-white',
    'Pending': 'bg-[#FF9500] text-white',
    'Needs Revision': 'bg-[#FF3B30] text-white',
  };

  return (
    <span className={`text-xs px-3 py-1.5 rounded-full font-semibold shadow-sm ${styles[status]}`}>
      {status}
    </span>
  );
};
