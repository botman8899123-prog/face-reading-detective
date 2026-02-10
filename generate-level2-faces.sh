#!/bin/bash

API_KEY="$1"
OUTPUT_DIR="images/level2"

# Emotion definitions with detailed prompts
declare -A EMOTIONS=(
    ["happy"]="smiling brightly with sparkling eyes, showing genuine joy and happiness, teeth visible in a wide smile"
    ["sad"]="with downturned mouth, teary eyes, and a melancholic expression, eyebrows slightly furrowed in sadness"
    ["angry"]="with furrowed eyebrows, narrowed eyes, tight jaw, and an intense scowl showing frustration and anger"
    ["surprised"]="with wide open eyes, raised eyebrows high, and mouth forming a perfect O-shape in surprise and amazement"
    ["scared"]="with wide fearful eyes showing white around the iris, tense worried expression, eyebrows raised, and mouth slightly open in fear"
)

# Generate 3 variations for each emotion
for emotion in happy sad angry surprised scared; do
    description="${EMOTIONS[$emotion]}"
    
    for i in 01 02 03; do
        filename="face-${emotion}-${i}.png"
        filepath="${OUTPUT_DIR}/${filename}"
        
        echo "Generating ${filename}..."
        
        # Create diverse prompts for each variation
        case $i in
            01) ethnicity="Asian" ;;
            02) ethnicity="Hispanic" ;;
            03) ethnicity="African" ;;
        esac
        
        prompt="Close-up portrait photo of a ${emotion} 6-year-old ${ethnicity} child ${description}. Photorealistic, natural soft lighting, neutral background, front-facing view, professional photography quality."
        
        # Call DALL-E 3 API
        response=$(curl -s https://api.openai.com/v1/images/generations \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer ${API_KEY}" \
            -d "{
                \"model\": \"dall-e-3\",
                \"prompt\": \"${prompt}\",
                \"n\": 1,
                \"size\": \"1024x1024\",
                \"quality\": \"standard\"
            }")
        
        # Extract image URL
        image_url=$(echo "$response" | grep -o '"url":"[^"]*"' | head -1 | sed 's/"url":"\(.*\)"/\1/')
        
        if [ -n "$image_url" ]; then
            # Download the image
            curl -s "$image_url" -o "$filepath"
            echo "✓ Saved ${filename}"
        else
            echo "✗ Failed to generate ${filename}"
            echo "Response: $response"
        fi
        
        # Rate limiting - wait between requests
        sleep 2
    done
done

echo ""
echo "✅ Level 2 face generation complete!"
