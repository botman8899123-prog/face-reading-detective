#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

const API_KEY = process.argv[2];
const OUTPUT_DIR = 'images/level1';

const faces = [
  { emotion: 'angry', filename: 'face-angry-02.png' },
  { emotion: 'angry', filename: 'face-angry-03.png' },
  { emotion: 'angry', filename: 'face-angry-04.png' },
  { emotion: 'angry', filename: 'face-angry-05.png' },
];

async function generateImage(emotion, filename) {
  const prompt = `Close-up portrait photo of a ${emotion} 6-year-old child. Photorealistic, clear facial expression, natural lighting, diverse ethnicity.`;
  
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
      
      // Download the image with timeout handling
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout
      
      try {
        const imageResponse = await fetch(imageUrl, { 
          signal: controller.signal 
        });
        clearTimeout(timeout);
        
        const buffer = await imageResponse.arrayBuffer();
        
        // Save to file
        const filepath = path.join(OUTPUT_DIR, filename);
        fs.writeFileSync(filepath, Buffer.from(buffer));
        
        console.log(`✓ Saved ${filename}`);
        return true;
      } catch (downloadError) {
        clearTimeout(timeout);
        console.log(`✗ Failed to download ${filename}: ${downloadError.message}`);
        console.log(`Retrying in 5 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Retry download once
        const retryResponse = await fetch(imageUrl);
        const buffer = await retryResponse.arrayBuffer();
        const filepath = path.join(OUTPUT_DIR, filename);
        fs.writeFileSync(filepath, Buffer.from(buffer));
        console.log(`✓ Saved ${filename} (retry successful)`);
        return true;
      }
    } else {
      console.log(`✗ Failed to generate ${filename}`);
      console.log(JSON.stringify(data, null, 2));
      return false;
    }
  } catch (error) {
    console.log(`✗ Error generating ${filename}: ${error.message}`);
    return false;
  }
}

async function generateAll() {
  for (const face of faces) {
    await generateImage(face.emotion, face.filename);
    // Wait 3 seconds between requests
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  console.log('\n✅ All remaining faces generated!');
}

generateAll().catch(console.error);
