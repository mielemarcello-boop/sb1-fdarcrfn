import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HeroVideo from './components/HeroVideo';
import TravelForm from './components/TravelForm';
import PersonalizedRecommendations from './components/PersonalizedRecommendations';
import Results from './components/Results';
import SharedRecommendations from './components/SharedRecommendations';
import AdminSubmissions from './components/AdminSubmissions';
import ErrorBoundary from './components/ErrorBoundary';
import AboutSection from './components/AboutSection';
import NewsletterSection from './components/NewsletterSection';

const App: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-stone-50 dark:bg-stone-900">
          <Routes>
            <Route path="/" element={
              <main>
                <HeroVideo onStartDiscovery={() => setIsFormOpen(true)} />
                <AboutSection />
                <NewsletterSection />
                <TravelForm 
                  isOpen={isFormOpen} 
                  onClose={() => setIsFormOpen(false)} 
                />
              </main>
            } />
            <Route path="/results" element={<Results />} />
            <Route path="/recommendations" element={<PersonalizedRecommendations />} />
            <Route path="/share" element={<SharedRecommendations />} />
            <Route path="/admin" element={<AdminSubmissions />} />
          </Routes>
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;