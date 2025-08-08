import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, X, MapPin, Coffee, Bed, Camera, Users, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { submitTravelPreferences } from '../lib/supabase';
import { submitFeedback } from '../lib/feedback';
import { trackFormStart, trackFormStep, trackFormComplete, trackFormDropoff, trackFeedbackSubmitted } from '../lib/analytics';

interface FormData {
  name: string;
  travelStyle: string;
  accommodationType: string;
  diningPreference: string;
  experienceType: string;
  groupSize: string;
  budget: string;
  destination: string;
  email: string;
}

interface TravelFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const TravelForm: React.FC<TravelFormProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    travelStyle: '',
    accommodationType: '',
    diningPreference: '',
    experienceType: '',
    groupSize: '',
    budget: '',
    destination: '',
    email: ''
  });

  const steps = [
    {
      id: 'welcome',
      title: "Let's discover your perfect travel style ✨",
      subtitle: "I'm here to help you find places that truly match your vibe.",
      type: 'welcome'
    },
    {
      id: 'name',
      title: "What should I call you?",
      subtitle: "Just your first name is perfect",
      type: 'input',
      field: 'name' as keyof FormData,
      placeholder: "Enter your name"
    },
    {
      id: 'travelStyle',
      title: `Nice to meet you${formData.name ? `, ${formData.name}` : ''}! How do you like to travel?`,
      subtitle: "Choose the style that resonates most with you",
      type: 'choice',
      field: 'travelStyle' as keyof FormData,
      options: [
        { value: 'slow-mindful', label: 'Slow & mindful', icon: '🧘‍♀️', description: 'I prefer fewer places, deeper experiences' },
        { value: 'cultural-immersion', label: 'Cultural immersion', icon: '🎭', description: 'Local traditions and authentic experiences' },
        { value: 'design-aesthetic', label: 'Design & aesthetic', icon: '✨', description: 'Beautiful spaces and Instagram-worthy spots' },
        { value: 'adventure-active', label: 'Adventure & active', icon: '🏔️', description: 'Outdoor activities and adrenaline rushes' }
      ]
    },
    {
      id: 'accommodationType',
      title: "Where do you love to stay?",
      subtitle: "Your accommodation sets the tone for your entire trip",
      type: 'choice',
      field: 'accommodationType' as keyof FormData,
      options: [
        { value: 'boutique-hotels', label: 'Boutique hotels', icon: '🏨', description: 'Unique character and personalized service' },
        { value: 'design-stays', label: 'Design-forward stays', icon: '🎨', description: 'Architectural gems and stylish interiors' },
        { value: 'local-authentic', label: 'Local & authentic', icon: '🏡', description: 'Family-run places with local charm' },
        { value: 'luxury-resorts', label: 'Luxury resorts', icon: '🌴', description: 'Premium amenities and exceptional service' }
      ]
    },
    {
      id: 'diningPreference',
      title: "How do you like to dine?",
      subtitle: "Food is such an important part of travel",
      type: 'choice',
      field: 'diningPreference' as keyof FormData,
      options: [
        { value: 'hidden-gems', label: 'Hidden local gems', icon: '💎', description: 'Secret spots locals actually go to' },
        { value: 'fine-dining', label: 'Fine dining experiences', icon: '🍽️', description: 'Michelin stars and chef-driven cuisine' },
        { value: 'street-food', label: 'Street food & markets', icon: '🌮', description: 'Authentic flavors and casual vibes' },
        { value: 'farm-to-table', label: 'Farm-to-table', icon: '🌱', description: 'Sustainable and locally-sourced ingredients' }
      ]
    },
    {
      id: 'experienceType',
      title: "What kind of experiences excite you most?",
      subtitle: "This helps me understand what makes your trip memorable",
      type: 'choice',
      field: 'experienceType' as keyof FormData,
      options: [
        { value: 'cultural-arts', label: 'Cultural & arts', icon: '🎨', description: 'Museums, galleries, and creative spaces' },
        { value: 'nature-outdoors', label: 'Nature & outdoors', icon: '🌿', description: 'Hiking, beaches, and natural wonders' },
        { value: 'nightlife-social', label: 'Nightlife & social', icon: '🍸', description: 'Bars, clubs, and social experiences' },
        { value: 'wellness-relaxation', label: 'Wellness & relaxation', icon: '🧘', description: 'Spas, yoga, and peaceful retreats' }
      ]
    },
    {
      id: 'groupSize',
      title: "Who are you usually traveling with?",
      subtitle: "This helps me recommend the right types of places",
      type: 'choice',
      field: 'groupSize' as keyof FormData,
      options: [
        { value: 'solo', label: 'Solo traveler', icon: '🎒', description: 'Just me, exploring at my own pace' },
        { value: 'couple', label: 'As a couple', icon: '💕', description: 'Romantic getaways and intimate experiences' },
        { value: 'small-group', label: 'Small group (3-6)', icon: '👥', description: 'Close friends or family adventures' },
        { value: 'large-group', label: 'Large group (7+)', icon: '👨‍👩‍👧‍👦', description: 'Big celebrations or family reunions' }
      ]
    },
    {
      id: 'budget',
      title: "What's your typical travel budget style?",
      subtitle: "No judgment here - just want to show you the right options",
      type: 'choice',
      field: 'budget' as keyof FormData,
      options: [
        { value: 'budget-conscious', label: 'Budget-conscious', icon: '💰', description: 'Great value and smart spending' },
        { value: 'mid-range', label: 'Mid-range comfort', icon: '💳', description: 'Balance of quality and value' },
        { value: 'luxury-focused', label: 'Luxury-focused', icon: '💎', description: 'Premium experiences worth the splurge' },
        { value: 'money-no-object', label: 'Money no object', icon: '🏆', description: 'The absolute best, regardless of cost' }
      ]
    },
    {
      id: 'destination',
      title: "Where are you dreaming of going?",
      subtitle: "Any specific destination in mind, or are you open to suggestions?",
      type: 'input',
      field: 'destination' as keyof FormData,
      placeholder: "e.g., Japan, somewhere warm, surprise me!"
    },
    {
      id: 'email',
      title: "Almost done! Where should I send your personalized recommendations?",
      subtitle: "I'll curate a beautiful travel guide just for you",
      type: 'input',
      field: 'email' as keyof FormData,
      placeholder: "your@email.com",
      inputType: 'email'
    },
    {
      id: 'complete',
      title: "Perfect! Let's see your personalized recommendations ✨",
      subtitle: "Your curated travel matches are ready. Click below to explore places that fit your unique style.",
      type: 'complete'
    }
  ];

  const currentStepData = steps[currentStep];

  // Track form start when opened
  React.useEffect(() => {
    if (isOpen && currentStep === 0) {
      trackFormStart();
    }
  }, [isOpen]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      // Track step completion
      trackFormStep(currentStep + 1, currentStepData.id);
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      // Track potential dropoff
      trackFormDropoff(currentStep, currentStepData.id);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleInputChange = (value: string) => {
    if (currentStepData.field) {
      setFormData(prev => ({
        ...prev,
        [currentStepData.field!]: value
      }));
    }
  };

  const handleChoiceSelect = (value: string) => {
    if (currentStepData.field) {
      setFormData(prev => ({
        ...prev,
        [currentStepData.field!]: value
      }));
      // Auto-advance after selection
      setTimeout(() => {
        handleNext();
      }, 500);
    }
  };

  const canProceed = () => {
    if (currentStepData.type === 'welcome') return true;
    if (currentStepData.type === 'complete') return false;
    if (currentStepData.field) {
      return formData[currentStepData.field].trim() !== '';
    }
    return false;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      // Save to localStorage instead of Supabase
      localStorage.setItem('atrium:lastForm', JSON.stringify(formData));
      
      // 🔍 DEBUG: Show success message in UI
      console.log('💾 Form data saved to localStorage successfully');
      
      // Track form completion
      trackFormComplete(formData);
      
      // Show feedback step instead of navigating immediately
      setShowFeedback(true);
      
    } catch (error) {
      console.error('Error saving form data:', error);
      setSubmitError('Failed to save your preferences. Please try again.');
    } finally {
      await attemptSupabaseSubmit();
      setIsSubmitting(false);
    }
  };

  const attemptSupabaseSubmit = async () => {
    console.log('🔄 Starting Supabase submission attempt...');
    try {
      await submitTravelPreferences({
        name: formData.name,
        travelStyle: formData.travelStyle,
        accommodationType: formData.accommodationType,
        diningPreference: formData.diningPreference,
        experienceType: formData.experienceType,
        groupSize: formData.groupSize,
        budget: formData.budget,
        destination: formData.destination,
        email: formData.email,
      });
      console.log('🎯 Supabase submission completed without errors');
    } catch (error) {
      // This should not happen anymore since submitTravelPreferences doesn't throw
      console.log('Unexpected error in submission, continuing with local results:', error);
    }
  };

  const handleFeedbackSubmit = async (wasUseful: boolean) => {
    try {
      await submitFeedback({
        was_useful: wasUseful,
        feedback_text: feedbackText.trim() || undefined
      });
      
      trackFeedbackSubmitted(wasUseful, !!feedbackText.trim());
      setFeedbackSubmitted(true);
      
      // Navigate to results after feedback
      setTimeout(() => {
        navigate('/results');
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      // Still navigate even if feedback fails
      navigate('/results');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-surface rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-line">
          <div className="text-sm text-muted">
            Step {currentStep + 1} of {steps.length}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-card rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-muted" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-4">
          <div className="w-full bg-card rounded-full h-1">
            <div 
              className="bg-accent h-1 rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <div className="min-h-[400px] flex flex-col justify-center">
            {/* Feedback Step */}
            {showFeedback && !feedbackSubmitted ? (
              <>
                <h2 className="font-serif text-primary mb-3 leading-tight">
                  Quick question: Was this form helpful? 🤔
                </h2>
                <p className="text-muted mb-8 text-lg leading-relaxed">
                  Your feedback helps us improve the experience for future travelers.
                </p>
                
                <div className="space-y-4 mb-6">
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={() => handleFeedbackSubmit(true)}
                      className="btn btn-primary"
                    >
                      👍 Yes, helpful
                    </button>
                    <button
                      onClick={() => handleFeedbackSubmit(false)}
                      className="btn btn-ghost"
                    >
                      👎 Could be better
                    </button>
                  </div>
                  
                  <div className="max-w-md mx-auto">
                    <textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Any specific feedback? (optional)"
                      className="w-full p-3 rounded-lg resize-none"
                      rows={3}
                    />
                  </div>
                </div>
              </>
            ) : showFeedback && feedbackSubmitted ? (
              <>
                <h2 className="font-serif text-primary mb-3 leading-tight">
                  Thank you for your feedback! 🙏
                </h2>
                <p className="text-muted mb-8 text-lg leading-relaxed">
                  Taking you to your personalized recommendations now...
                </p>
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 text-muted">
                    <div className="w-4 h-4 border-2 border-muted border-t-transparent rounded-full animate-spin"></div>
                    Loading your matches...
                  </div>
                </div>
              </>
            ) : (
              <>
            <h2 className="font-serif text-primary mb-3 leading-tight">
              {currentStepData.title}
            </h2>
            <p className="text-muted mb-8 text-lg leading-relaxed">
              {currentStepData.subtitle}
            </p>

            {/* Welcome Step */}
            {currentStepData.type === 'welcome' && (
              <div className="text-center">
                <div className="text-6xl mb-6">✈️</div>
                <button
                  onClick={handleNext}
                  className="btn btn-primary btn-lg"
                >
                  Let's start
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Input Step */}
            {currentStepData.type === 'input' && (
              <div className="space-y-6">
                <input
                  type={currentStepData.inputType || 'text'}
                  value={currentStepData.field ? formData[currentStepData.field] : ''}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && canProceed()) {
                      e.preventDefault();
                      if (currentStepData.field === 'email') {
                        handleSubmit();
                      } else {
                        handleNext();
                      }
                    }
                  }}
                  placeholder={currentStepData.placeholder}
                  className="w-full text-xl p-4 border-b-2 border-line focus:border-accent outline-none transition-colors bg-transparent"
                  autoFocus
                />
              </div>
            )}

            {/* Choice Step */}
            {currentStepData.type === 'choice' && currentStepData.options && (
              <div className="space-y-3">
                {currentStepData.options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleChoiceSelect(option.value)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 hover:border-stone-300 hover:bg-stone-50 ${
                      currentStepData.field && formData[currentStepData.field] === option.value
                        ? 'border-accent bg-card'
                        : 'border-line'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-2xl">{option.icon}</span>
                      <div>
                        <div className="font-medium text-primary mb-1">{option.label}</div>
                        <div className="text-sm text-muted">{option.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Complete Step */}
            {currentStepData.type === 'complete' && (
              <div className="text-center">
                <div className="text-6xl mb-6">🎉</div>
                <button
                  onClick={() => {
                    navigate('/results');
                    onClose();
                  }}
                  className="btn btn-primary btn-lg"
                >
                  View My Recommendations
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
              </>
            )}
          </div>

          {/* Navigation */}
          {!showFeedback && currentStepData.type !== 'welcome' && currentStepData.type !== 'complete' && (
            <div className="flex items-center justify-between pt-8 border-t border-line">
              <button
                onClick={handleBack}
                className="btn btn-ghost"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {currentStepData.type === 'input' && currentStepData.field === 'email' ? (
                <button
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Saving...' : 'Get my recommendations'}
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Error Message */}
          {submitError && !showFeedback && (
            <div className="mt-4 p-4 bg-card border border-accent rounded-lg">
              <p className="text-accent text-sm">{submitError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TravelForm;