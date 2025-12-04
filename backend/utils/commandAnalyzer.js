const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'your-api-key-here',
});

/**
 * Analyzes a natural language command to determine the video editing operation
 * @param {string} command - Natural language command from user
 * @returns {Object} The parsed operation with parameters
 */
async function analyzeCommand(command) {
  try {
    const message = await anthropic.messages.create({
      model: "claude-3-opus-20240229",
      max_tokens: 1000,
      system: `You are a video editing assistant. You analyze text commands and convert them to structured video editing operations.
      
Your output must be valid JSON with the following structure:
{
  "operation": "trim|cut|speed|add-text|add-filter|etc",
  "params": {
    // Specific parameters for the operation
  },
  "confidence": 0.1-1.0 // How confident you are in the interpretation
}

For example:
- "trim the first 5 seconds" -> { "operation": "trim", "params": { "startTime": 0, "endTime": 5 }, "confidence": 0.95 }
- "speed up the middle section by 2x" -> { "operation": "speed", "params": { "section": "middle", "factor": 2 }, "confidence": 0.8 }

Always respond with valid JSON only.`,
      messages: [
        {
          role: "user",
          content: command
        }
      ],
    });

    // Parse the response as JSON
    const content = message.content[0].text;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error analyzing command:', error);
    
    // Fallback parsing if AI analysis fails
    return fallbackCommandParser(command);
  }
}

/**
 * Fallback parser if AI analysis fails
 * Uses simple keyword matching
 */
function fallbackCommandParser(command) {
  const cmd = command.toLowerCase();
  
  // Simple trim detection
  if (cmd.includes('trim') || cmd.includes('cut')) {
    // Extract time values using regex
    const timeRegex = /(\d+)\s*(s|sec|second|m|min|minute)/g;
    const matches = [...cmd.matchAll(timeRegex)];
    
    let startTime = 0;
    let endTime = 30; // Default 30 seconds if not specified
    
    if (matches.length >= 1) {
      if (cmd.includes('first') || cmd.includes('beginning')) {
        startTime = 0;
        endTime = parseInt(matches[0][1]);
      } else if (cmd.includes('last') || cmd.includes('end')) {
        // This would require knowing video duration, using placeholder
        startTime = -parseInt(matches[0][1]);
        endTime = -1;
      } else if (matches.length >= 2) {
        startTime = parseInt(matches[0][1]);
        endTime = parseInt(matches[1][1]);
      }
    }
    
    return {
      operation: 'trim',
      params: { startTime, endTime },
      confidence: 0.6
    };
  }
  
  // Speed change detection
  if (cmd.includes('speed') || cmd.includes('faster') || cmd.includes('slower')) {
    let factor = 1.0;
    
    if (cmd.includes('2x') || cmd.includes('twice') || cmd.includes('double')) {
      factor = 2.0;
    } else if (cmd.includes('0.5x') || cmd.includes('half')) {
      factor = 0.5;
    } else {
      // Extract numeric values
      const match = cmd.match(/(\d+(\.\d+)?)\s*x/);
      if (match) {
        factor = parseFloat(match[1]);
      }
    }
    
    return {
      operation: 'speed',
      params: { factor },
      confidence: 0.6
    };
  }
  
  // Add more fallback parsing as needed
  
  // Default fallback
  return {
    operation: 'unknown',
    params: {},
    confidence: 0.3
  };
}

module.exports = { analyzeCommand };
