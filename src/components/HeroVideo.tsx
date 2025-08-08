import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Play } from 'lucide-react';

interface HeroVideoProps {
  onStartDiscovery: () => void;
}

const HeroVideo: React.FC<HeroVideoProps> = ({ onStartDiscovery }) => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Disable video loading temporarily
    setShouldLoadVideo(false);
    console.log('Video enabled');
  }, []);

  const handleVideoLoad = () => {
    console.log('Video loaded successfully');
    setVideoLoaded(true);
    setVideoError(false);
  };

  const handleVideoError = () => {
    console.error('Video failed to load, falling back to poster image');
    setVideoError(true);
    setVideoLoaded(false);
  };

  const handleVideoCanPlay = () => {
    console.log('Video can play, attempting autoplay');
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay failed, that's okay
        console.warn('Autoplay prevented by browser');
      });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-stone-900">
      {/* Background Video or Poster */}
      <div className="absolute inset-0 w-full h-full">
        {shouldLoadVideo && !videoError ? (
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              videoLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            playsInline
            muted
            loop
            autoPlay
            poster="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=1080&fit=crop&q=80"
            onLoadedData={handleVideoLoad}
            onError={handleVideoError}
            onCanPlay={handleVideoCanPlay}
          >
            <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4" />
            <source src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4" type="video/mp4" />
          </video>
        ) : null}
        
        {/* Fallback poster image (always present) */}
        <div 
          className={`absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ${
            (!shouldLoadVideo || videoError || !videoLoaded) ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=1080&fit=crop&q=80)'
          }}
        />
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
      
      {/* Content */}
      <div className="relative z-10 container text-center px-6">
        <div className="max-w-4xl mx-auto">
          {/* Main Headline */}
          <h1 className="font-serif text-white mb-6 leading-tight">
            <span className="block text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-light tracking-tight">
              Travel like a
            </span>
            <span className="block text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-medium tracking-tight text-amber-400 mt-2">
              curator
            </span>
          </h1>

          {/* Subcopy */}
          <p className="text-xl md:text-2xl lg:text-3xl text-white/90 font-light leading-relaxed mb-12 max-w-3xl mx-auto">
            Discover places tailored to your style — from hidden bars to design-led stays. 
            <span className="block mt-2 text-amber-400/80">
              Atrium helps like-minded travelers find handpicked recommendations.
            </span>
          </p>

          {/* CTA Button */}
          <button
            onClick={onStartDiscovery}
            aria-label="Start your personalized travel discovery"
            className="group inline-flex items-center gap-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-full font-medium text-lg transition-all duration-300 hover:bg-white/20 hover:border-white/30 hover:scale-105 hover:-translate-y-1"
          >
            <span>Start Your Discovery</span>
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </button>

          {/* Admin Link */}
          <div className="mt-8">
            <a
              href="/admin"
              className="text-white/60 hover:text-white/80 text-sm transition-colors"
            >
              Admin
            </a>
          </div>

          {/* Video Control Hint */}
          {shouldLoadVideo && !videoError && (
            <div className="mt-8 flex items-center justify-center gap-2 text-white/60 text-sm">
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Immersive background experience</span>
            </div>
          )}
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center" aria-hidden="true">
          <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-bounce" />
        </div>
      </div>
    </section>
  );
};

export default HeroVideo;