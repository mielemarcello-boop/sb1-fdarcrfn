import React from 'react';
import { Sparkles, MapPin, Heart } from 'lucide-react';

const AboutSection: React.FC = () => {
  return (
    <section className="py-24 bg-white">
      <div className="container max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-serif text-stone-900 mb-6">
            How Atrium Works
          </h2>
          <p className="text-xl text-stone-600 font-light max-w-3xl mx-auto leading-relaxed">
            We're not just another travel app. Atrium is your personal curator, 
            connecting you with places that match your unique style and values.
          </p>
        </div>

        {/* 3-Step Process */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
          {/* Step 1 */}
          <div className="text-center">
            <div className="w-16 h-16 bg-stone-900 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
              1
            </div>
            <h3 className="text-2xl font-serif text-stone-900 mb-4">Personal Curation</h3>
            <p className="text-stone-600 leading-relaxed text-lg">
              Our algorithm learns your travel style and preferences to recommend places 
              that truly resonate with who you are.
            </p>
          </div>

          {/* Step 2 */}
          <div className="text-center">
            <div className="w-16 h-16 bg-stone-900 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
              2
            </div>
            <h3 className="text-2xl font-serif text-stone-900 mb-4">Hidden Gems</h3>
            <p className="text-stone-600 leading-relaxed text-lg">
              Discover boutique hotels, secret bars, and design-forward spaces 
              that most travelers never find.
            </p>
          </div>

          {/* Step 3 */}
          <div className="text-center">
            <div className="w-16 h-16 bg-stone-900 text-white rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
              3
            </div>
            <h3 className="text-2xl font-serif text-stone-900 mb-4">Quality Over Quantity</h3>
            <p className="text-stone-600 leading-relaxed text-lg">
              Every recommendation is hand-picked by our team of travel curators 
              who share your passion for exceptional experiences.
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-stone-50 rounded-2xl p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-serif text-stone-900 mb-2">500+</div>
              <div className="text-stone-600 font-medium">Curated Places</div>
            </div>
            <div>
              <div className="text-4xl font-serif text-stone-900 mb-2">25+</div>
              <div className="text-stone-600 font-medium">Cities Worldwide</div>
            </div>
            <div>
              <div className="text-4xl font-serif text-stone-900 mb-2">10k+</div>
              <div className="text-stone-600 font-medium">Happy Travelers</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;