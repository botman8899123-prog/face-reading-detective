#!/bin/bash

API_KEY="$1"
OUTPUT_DIR="face-reading-game/images/level1"

generate_face() {
    local emotion="$1"
    local filename="$2"
    local prompt="Close-up portrait photo of a $emotion 6-year-old child. Photorealistic, clear facial expression, natural lighting, diverse ethnicity."
    
    echo "Generating $filename..."
    
    response=$(curl -s https://api.openai.com/v1/images/generations \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $API_KEY" \
        -d "{
            \"model\": \"dall-e-3\",
            \"prompt\": \"$prompt\",
            \"n\": 1,
            \"size\": \"1024x1024\",
            \"quality\": \"standard\"
        }")
    
    image_url=$(echo "$response" | grep -o '"url":"[^"]*"' | head -1 | cut -d'"' -f4)
    
    if [ -n "$image_url" ]; then
        curl -s "$image_url" -o "$OUTPUT_DIR/$filename"
        echo "✓ Saved $filename"
    else
        echo "✗ Failed to generate $filename"
        echo "$response"
    fi
    
    # Rate limiting - wait 2 seconds between requests
    sleep 2
}

# Generate happy faces
generate_face "joyful" "face-happy-04.png"
generate_face "joyful" "face-happy-05.png"

# Generate sad faces
generate_face "sad" "face-sad-02.png"
generate_face "sad" "face-sad-03.png"
generate_face "sad" "face-sad-04.png"
generate_face "sad" "face-sad-05.png"

# Generate angry faces
generate_face "angry" "face-angry-02.png"
generate_face "angry" "face-angry-03.png"
generate_face "angry" "face-angry-04.png"
generate_face "angry" "face-angry-05.png"

echo "All faces generated!"
