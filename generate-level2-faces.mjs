#!/usr/bin/env node

import { writeFile } from 'fs/promises';
import { join } from 'path';

const API_KEY = process.argv[2];
const OUTPUT_DIR = 'images/level2';

const emotions = {
    happy: "smiling brightly with sparkling eyes, showing genuine joy and happiness, teeth visible in a wide smile",
    sad: "with downturned mouth, teary eyes, and a melancholic expression, eyebrows slightly furrowed in sadness",
    angry: "with furrowed eyebrows, narrowed eyes, tight jaw, and an intense scowl showing frustration and anger",
    surprised: "with wide open eyes, raised eyebrows high, and mouth forming a perfect O-shape in surprise and amazement",
    scared: "with wide fearful eyes showing white around the iris, tense worried expression, eyebrows raised, and mouth slightly open in fear"
};

const ethnicities = {
    '01': 'Asian',
    '02': 'Hispanic',
    '03': 'African'
};

async function generateImage(emotion, description, number) {
    const filename = `face-${emotion}-${number}.png`;
    const filepath = join(OUTPUT_DIR, filename);
    const ethnicity = ethnicities[number];
    
    const prompt = `Close-up portrait photo of a ${emotion} 6-year-old ${ethnicity} child ${description}. Photorealistic, natural soft lighting, neutral background, front-facing view, professional photography quality.`;
    
    console.log(`Generating ${filename}...`);
    
    try {
        const response = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'dall-e-3',
                prompt: prompt,
                n: 1,
                size: '1024x1024',
                quality: 'standard'
            })
        });
        
        const data = await response.json();
        
        if (data.data && data.data[0] && data.data[0].url) {
            const imageUrl = data.data[0].url;
            
            // Download the image
            const imageResponse = await fetch(imageUrl);
            const imageBuffer = await imageResponse.arrayBuffer();
            
            await writeFile(filepath, Buffer.from(imageBuffer));
            console.log(`✓ Saved ${filename}`);
            return filename;
        } else {
            console.error(`✗ Failed to generate ${filename}`);
            console.error('Response:', JSON.stringify(data, null, 2));
            return null;
        }
    } catch (error) {
        console.error(`✗ Error generating ${filename}:`, error.message);
        return null;
    }
}

async function main() {
    const generated = [];
    
    for (const [emotion, description] of Object.entries(emotions)) {
        for (const number of ['01', '02', '03']) {
            const filename = await generateImage(emotion, description, number);
            if (filename) {
                generated.push(filename);
            }
            
            // Rate limiting - wait between requests
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }
    
    console.log('\n✅ Level 2 face generation complete!');
    console.log(`Generated ${generated.length}/15 images:`);
    generated.forEach(f => console.log(`  - ${f}`));
}

main().catch(console.error);
