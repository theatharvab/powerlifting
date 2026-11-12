import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import HomePage from './pages/Home';
import TrainPage from './pages/Train';
import HistoryPage from './pages/History';
import ProgressPage from './pages/Progress';
import ProgramsPage from './pages/Programs';
import ToolsPage from './pages/Tools';
import MeetsPage from './pages/Meets';
import SettingsPage from './pages/Settings';
import ExercisesPage from './pages/Exercises';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/"           element={<HomePage />} />
          <Route path="/train"      element={<TrainPage />} />
          <Route path="/history"    element={<HistoryPage />} />
          <Route path="/progress"   element={<ProgressPage />} />
          <Route path="/programs"   element={<ProgramsPage />} />
          <Route path="/tools"      element={<ToolsPage />} />
          <Route path="/meets"      element={<MeetsPage />} />
          <Route path="/settings"   element={<SettingsPage />} />
          <Route path="/exercises"  element={<ExercisesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
