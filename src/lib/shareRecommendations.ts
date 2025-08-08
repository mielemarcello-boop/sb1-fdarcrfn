import { supabase } from './supabase';
import type { RecommendationMatch, TravelPreference } from './recommendations';

export interface SharedRecommendation {
  id: string;
  user_email: string;
  share_uuid: string;
  recommendations_data: RecommendationMatch[];
  user_preferences: TravelPreference;
  created_at: string;
  expires_at?: string;
  view_count: number;
}

// Get user email from localStorage (from form submission)
const getUserEmail = (): string | null => {
  try {
    const formData = localStorage.getItem('atrium:lastForm');
    if (formData) {
      const parsed = JSON.parse(formData);
      return parsed.email || null;
    }
  } catch (error) {
    console.error('Error getting user email from localStorage:', error);
  }
  return null;
};

// Create a shareable link for recommendations
export const createShareableLink = async (
  recommendations: RecommendationMatch[],
  userPreferences: TravelPreference
): Promise<string> => {
  const userEmail = getUserEmail();
  
  if (!userEmail) {
    throw new Error('User email not found. Please complete the travel form first.');
  }

  console.log('🔗 Creating shareable link for recommendations...');

  try {
    const { data, error } = await supabase
      .from('shared_recommendations')
      .insert({
        user_email: userEmail,
        recommendations_data: recommendations,
        user_preferences: userPreferences,
      })
      .select('share_uuid')
      .single();

    if (error) {
      throw error;
    }

    const shareUrl = `${window.location.origin}/share?uid=${data.share_uuid}`;
    console.log('✅ Shareable link created:', shareUrl);
    
    return shareUrl;
  } catch (error) {
    console.error('❌ Error creating shareable link:', error);
    throw error;
  }
};

// Get shared recommendations by UUID
export const getSharedRecommendations = async (shareUuid: string): Promise<SharedRecommendation | null> => {
  console.log('📋 Fetching shared recommendations for UUID:', shareUuid);

  try {
    const { data, error } = await supabase
      .from('shared_recommendations')
      .select('*')
      .eq('share_uuid', shareUuid)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('📝 No shared recommendations found for UUID');
        return null;
      }
      throw error;
    }

    // Increment view count
    await supabase
      .from('shared_recommendations')
      .update({ view_count: data.view_count + 1 })
      .eq('share_uuid', shareUuid);

    console.log('✅ Shared recommendations fetched successfully');
    return data;
  } catch (error) {
    console.error('❌ Error fetching shared recommendations:', error);
    throw error;
  }
};

// Generate PDF content (basic implementation - can be enhanced with libraries like jsPDF)
export const generatePDF = async (
  recommendations: RecommendationMatch[],
  userPreferences: TravelPreference
): Promise<void> => {
  console.log('📄 Generating PDF for recommendations...');

  try {
    // Create a new window with the PDF content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Unable to open print window. Please check popup blockers.');
    }

    const pdfContent = generatePDFHTML(recommendations, userPreferences);
    
    printWindow.document.write(pdfContent);
    printWindow.document.close();
    
    // Wait for content to load, then trigger print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 500);
    };

    console.log('✅ PDF generation initiated');
  } catch (error) {
    console.error('❌ Error generating PDF:', error);
    throw error;
  }
};

// Generate HTML content for PDF
const generatePDFHTML = (
  recommendations: RecommendationMatch[],
  userPreferences: TravelPreference
): string => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatPreferenceField = (value: string): string => {
    return value
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' & ');
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Atrium - Your Travel Recommendations</title>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Inter', system-ui, sans-serif;
          line-height: 1.6;
          color: #1c1917;
          background: white;
          padding: 40px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          border-bottom: 2px solid #e7e5e4;
          padding-bottom: 30px;
        }
        
        .logo {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 10px;
        }
        
        .subtitle {
          font-size: 18px;
          color: #57534e;
          font-weight: 300;
        }
        
        .user-profile {
          background: #fafaf9;
          padding: 30px;
          border-radius: 12px;
          margin-bottom: 40px;
        }
        
        .user-profile h2 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          margin-bottom: 20px;
        }
        
        .preferences-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
          font-size: 14px;
        }
        
        .preference-item {
          display: flex;
          gap: 8px;
        }
        
        .preference-label {
          font-weight: 600;
          min-width: 120px;
        }
        
        .recommendations {
          margin-top: 40px;
        }
        
        .recommendations h2 {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          text-align: center;
          margin-bottom: 30px;
        }
        
        .recommendation-card {
          background: white;
          border: 1px solid #e7e5e4;
          border-radius: 12px;
          padding: 30px;
          margin-bottom: 30px;
          page-break-inside: avoid;
        }
        
        .card-header {
          display: flex;
          justify-content: between;
          align-items: flex-start;
          margin-bottom: 15px;
        }
        
        .place-name {
          font-family: 'Playfair Display', serif;
          font-size: 22px;
          font-weight: 600;
          margin-bottom: 5px;
        }
        
        .place-location {
          color: #57534e;
          font-size: 14px;
          margin-bottom: 15px;
        }
        
        .match-score {
          background: #1c1917;
          color: white;
          padding: 8px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          float: right;
        }
        
        .description {
          color: #44403c;
          font-size: 16px;
          line-height: 1.7;
          margin-bottom: 20px;
        }
        
        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 15px;
        }
        
        .tag {
          background: #f5f5f4;
          color: #44403c;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 500;
        }
        
        .editorial-tag {
          background: #fef3c7;
          color: #92400e;
        }
        
        .footer {
          text-align: center;
          margin-top: 50px;
          padding-top: 30px;
          border-top: 1px solid #e7e5e4;
          color: #57534e;
          font-size: 14px;
        }
        
        @media print {
          body { padding: 20px; }
          .recommendation-card { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Atrium</div>
        <div class="subtitle">Your Personal Travel Curation</div>
      </div>
      
      <div class="user-profile">
        <h2>Hello, ${userPreferences.name}!</h2>
        <div class="preferences-grid">
          <div class="preference-item">
            <span class="preference-label">Travel Style:</span>
            <span>${formatPreferenceField(userPreferences.travel_style)}</span>
          </div>
          <div class="preference-item">
            <span class="preference-label">Destination:</span>
            <span>${userPreferences.destination}</span>
          </div>
          <div class="preference-item">
            <span class="preference-label">Budget:</span>
            <span>${formatPreferenceField(userPreferences.budget)}</span>
          </div>
          <div class="preference-item">
            <span class="preference-label">Accommodation:</span>
            <span>${formatPreferenceField(userPreferences.accommodation_type)}</span>
          </div>
          <div class="preference-item">
            <span class="preference-label">Dining:</span>
            <span>${formatPreferenceField(userPreferences.dining_preference)}</span>
          </div>
          <div class="preference-item">
            <span class="preference-label">Generated:</span>
            <span>${formatDate(userPreferences.created_at)}</span>
          </div>
        </div>
      </div>
      
      <div class="recommendations">
        <h2>Your Curated Matches</h2>
        ${recommendations.map(match => `
          <div class="recommendation-card">
            <div class="card-header">
              <div>
                <div class="place-name">${match.place.name}</div>
                <div class="place-location">📍 ${match.place.city}</div>
              </div>
              <div class="match-score">
                ${match.matchPercentage > 0 ? `${match.matchPercentage}% Match` : '★ Editorial Pick'}
              </div>
            </div>
            
            <div class="description">
              ${match.place.description}
            </div>
            
            <div class="tags">
              ${match.matchingTags.map(tag => `
                <span class="tag ${tag === 'editorial pick' ? 'editorial-tag' : ''}">
                  ${tag === 'editorial pick' ? '✨ curated' : tag}
                </span>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      
      <div class="footer">
        <p>Generated by Atrium - Travel like a curator</p>
        <p>Visit atrium.com for more personalized recommendations</p>
      </div>
    </body>
    </html>
  `;
};

// Copy share URL to clipboard
export const copyToClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    console.log('✅ URL copied to clipboard');
  } catch (error) {
    console.error('❌ Error copying to clipboard:', error);
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }
};