import React, { useState } from 'react';
import { Mail, ArrowRight, Check, AlertCircle } from 'lucide-react';

const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address');
      return;
    }

    setStatus('loading');
    
    try {
      // Simulate API call - replace with actual newsletter signup
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store in localStorage for now
      const subscribers = JSON.parse(localStorage.getItem('atrium:newsletter') || '[]');
      if (!subscribers.includes(email)) {
        subscribers.push(email);
        localStorage.setItem('atrium:newsletter', JSON.stringify(subscribers));
      }
      
      setStatus('success');
      setMessage('Welcome to Atrium! Check your email for confirmation.');
      setEmail('');
      
      // Reset after 3 seconds
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
      
    } catch (error) {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
      
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 3000);
    }
  };

  return (
    <section className="py-24 bg-stone-900 text-white">
      <div className="container max-w-4xl mx-auto px-6 text-center">
        {/* Header */}
        <div className="mb-12">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-serif mb-6">
            Stay in the Know
          </h2>
          <p className="text-xl text-stone-300 font-light max-w-2xl mx-auto leading-relaxed">
            Get early access to new destinations, exclusive recommendations, 
            and insider travel tips delivered to your inbox.
          </p>
        </div>

        {/* Newsletter Form */}
        <form onSubmit={handleSubmit} className="max-w-md mx-auto mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={status === 'loading'}
                className="w-full px-6 py-4 rounded-full bg-white/10 border border-white/20 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={status === 'loading' || !email}
              className="inline-flex items-center gap-2 bg-white text-stone-900 px-8 py-4 rounded-full font-medium transition-all duration-300 hover:bg-stone-100 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {status === 'loading' ? (
                <>
                  <div className="w-4 h-4 border-2 border-stone-900 border-t-transparent rounded-full animate-spin" />
                  Subscribing...
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Status Message */}
        {message && (
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
            status === 'success' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {status === 'success' ? (
              <Check className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            {message}
          </div>
        )}

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 pt-16 border-t border-white/10">
          <div className="text-center">
            <div className="text-2xl font-serif mb-2">Weekly Picks</div>
            <div className="text-stone-400 text-sm">
              Handpicked places that match your style
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-serif mb-2">Early Access</div>
            <div className="text-stone-400 text-sm">
              Be first to discover new destinations
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-serif mb-2">Insider Tips</div>
            <div className="text-stone-400 text-sm">
              Local secrets from our curators
            </div>
          </div>
        </div>

        {/* Privacy Note */}
        <p className="text-xs text-stone-300 mt-8">
          We respect your privacy. Unsubscribe at any time. No spam, ever.
        </p>
      </div>
    </section>
  );
};

export default NewsletterSection;