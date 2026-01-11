import { useState } from "react";
import LandingPage from "./LandingPage";
import Dashboard from "./Dashboard";
import Setup from "./Setup";

function App() {
  // Stage 1: Has the user clicked "Get Started" on the landing page?
  const [hasStarted, setHasStarted] = useState(false);
  
  // Stage 2: Has the user finished the Setup/Calibration?
  const [userProfile, setUserProfile] = useState(null);

  return (
    <>
      {/* 1. If user hasn't started yet, show Landing Page */}
      {!hasStarted ? (
        <div onClick={() => setHasStarted(true)}>
           {/* Click anywhere to enter the App */}
           <LandingPage />
        </div>
      ) : (
        // 2. User has started. Now check if they have a Profile.
        !userProfile ? (
          // If no profile, show Setup Screen
          <Setup onComplete={(data) => setUserProfile(data)} />
        ) : (
          // 3. If profile exists, show Dashboard with their data
          <Dashboard userProfile={userProfile} />
        )
      )}
    </>
  );
}

export default App;