import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface TravelPreferences {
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

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { 
          status: 405, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const requestData: TravelPreferences = await req.json();

    // Validate required fields
    const requiredFields = [
      'name', 'travelStyle', 'accommodationType', 'diningPreference',
      'experienceType', 'groupSize', 'budget', 'destination', 'email'
    ];

    for (const field of requiredFields) {
      if (!requestData[field as keyof TravelPreferences]) {
        return new Response(
          JSON.stringify({ error: `Missing required field: ${field}` }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(requestData.email)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Insert travel preferences into database
    const { data, error } = await supabaseClient
      .from('travel_preferences')
      .insert({
        name: requestData.name,
        travel_style: requestData.travelStyle,
        accommodation_type: requestData.accommodationType,
        dining_preference: requestData.diningPreference,
        experience_type: requestData.experienceType,
        group_size: requestData.groupSize,
        budget: requestData.budget,
        destination: requestData.destination,
        email: requestData.email,
      })
      .select()
      .single();

    if (error) {
      console.error('Database error:', error);
      
      // Handle unique constraint violation (duplicate email)
      if (error.code === '23505') {
        return new Response(
          JSON.stringify({ error: 'Email already exists. Please use a different email address.' }),
          { 
            status: 409, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      return new Response(
        JSON.stringify({ error: 'Failed to save travel preferences' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // TODO: Here you could add email notification logic
    // For example, send a welcome email or notify your team

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Travel preferences saved successfully',
        id: data.id 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});