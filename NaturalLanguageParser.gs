/**
 * Natural Language Parser
 * Extracts structured data from natural language commands
 *
 * This is a regex-based parser for simple commands.
 * For more complex parsing, integrate with an LLM API (see LLM_INTEGRATION section below)
 */

/**
 * Parse a natural language command into structured data
 *
 * @param {string} commandText - Natural language command
 * @returns {Object} Parsed data object
 */
function parseNaturalLanguageCommand(commandText) {
  try {
    Logger.log('Parsing command: ' + commandText);

    const text = commandText.toLowerCase().trim();

    // Extract employee information
    const employee = extractEmployeeInfo(text, commandText);

    if (!employee.success) {
      return {
        success: false,
        message: employee.message
      };
    }

    // Extract equipment items
    const equipment = extractEquipmentItems(text);

    if (equipment.length === 0) {
      return {
        success: false,
        message: 'Could not identify any equipment items in the command'
      };
    }

    return {
      success: true,
      data: {
        firstName: employee.firstName,
        lastName: employee.lastName,
        rank: employee.rank,
        city: employee.city || 'Unknown',
        equipment: equipment
      }
    };

  } catch (error) {
    Logger.log('Error in parseNaturalLanguageCommand: ' + error.toString());
    return {
      success: false,
      message: 'Parsing error: ' + error.message
    };
  }
}

/**
 * Extract employee information from command text
 *
 * @param {string} text - Lowercase command text
 * @param {string} originalText - Original case command text
 * @returns {Object} Employee info or error
 */
function extractEmployeeInfo(text, originalText) {
  // Try to extract rank
  const ranks = [
    'officer', 'sergeant', 'lieutenant', 'captain',
    'deputy chief', 'chief', 'detective', 'corporal'
  ];

  let rank = null;
  let rankIndex = -1;

  for (const r of ranks) {
    const index = text.indexOf(r);
    if (index !== -1) {
      rank = capitalizeWords(r);
      rankIndex = index;
      break;
    }
  }

  if (!rank) {
    return {
      success: false,
      message: 'Could not identify rank. Please include a rank (e.g., Officer, Sergeant, Lieutenant)'
    };
  }

  // Extract name after rank
  // Pattern: rank FirstName LastName
  const afterRank = originalText.substring(rankIndex + rank.length).trim();

  // Extract the first two capitalized words as name
  const nameMatch = afterRank.match(/^([A-Z][a-z]+)\s+([A-Z][a-z]+)/);

  if (!nameMatch) {
    return {
      success: false,
      message: 'Could not identify employee name. Format: "Rank FirstName LastName"'
    };
  }

  return {
    success: true,
    firstName: nameMatch[1],
    lastName: nameMatch[2],
    rank: rank,
    city: extractCity(text)
  };
}

/**
 * Extract city if mentioned
 *
 * @param {string} text - Lowercase command text
 * @returns {string} City name or null
 */
function extractCity(text) {
  const cityPatterns = [
    /in\s+([A-Z][a-z]+)/i,
    /from\s+([A-Z][a-z]+)/i,
    /at\s+([A-Z][a-z]+)/i,
    /city:\s*([A-Z][a-z]+)/i
  ];

  for (const pattern of cityPatterns) {
    const match = text.match(pattern);
    if (match) {
      return capitalizeWords(match[1]);
    }
  }

  return 'Unknown';
}

/**
 * Extract equipment items from command text
 *
 * @param {string} text - Lowercase command text
 * @returns {Array} Array of equipment objects
 */
function extractEquipmentItems(text) {
  const equipment = [];

  // Extract shirts
  const shirts = extractClothingItem(text, ['shirt', 'shirts']);
  if (shirts) equipment.push(...shirts);

  // Extract sweaters
  const sweaters = extractClothingItem(text, ['sweater', 'sweaters']);
  if (sweaters) equipment.push(...sweaters);

  // Extract jackets
  const jackets = extractClothingItem(text, ['jacket', 'jackets']);
  if (jackets) equipment.push(...jackets);

  // Extract windbreakers
  const windbreakers = extractClothingItem(text, ['windbreaker', 'windbreakers']);
  if (windbreakers) equipment.push(...windbreakers);

  // Extract guns/firearms
  const guns = extractGunItem(text);
  if (guns) equipment.push(guns);

  return equipment;
}

/**
 * Extract a clothing item with size and quantity
 *
 * @param {string} text - Lowercase command text
 * @param {Array} keywords - Keywords for this item type
 * @returns {Array|null} Equipment objects or null
 */
function extractClothingItem(text, keywords) {
  const itemType = capitalizeWords(keywords[0].replace(/s$/, '')); // Remove plural
  const sizes = ['xs', 's', 'm', 'l', 'xl', '2xl', '3xl', 'small', 'medium', 'large', 'extra large'];

  const results = [];

  for (const keyword of keywords) {
    // Pattern 1: "N size item" (e.g., "2 large jackets", "one medium shirt")
    const pattern1 = new RegExp(`(\\d+|one|two|three|four|five)\\s+(${sizes.join('|')})\\s+${keyword}`, 'g');
    let match;

    while ((match = pattern1.exec(text)) !== null) {
      const quantity = parseQuantity(match[1]);
      const size = normalizeSize(match[2]);

      results.push({
        type: itemType,
        size: size,
        quantity: quantity
      });
    }

    // Pattern 2: "size item" (e.g., "large jacket", "medium shirt")
    const pattern2 = new RegExp(`(${sizes.join('|')})\\s+${keyword}`, 'g');

    while ((match = pattern2.exec(text)) !== null) {
      // Check if we already captured this with pattern1
      const alreadyCaptured = results.some(r =>
        r.size === normalizeSize(match[1]) && r.type === itemType
      );

      if (!alreadyCaptured) {
        results.push({
          type: itemType,
          size: normalizeSize(match[1]),
          quantity: 1
        });
      }
    }

    // Pattern 3: "N item" without size (e.g., "2 jackets")
    // In this case, we'll ask for size or default to medium
    const pattern3 = new RegExp(`(\\d+|one|two|three|four|five)\\s+${keyword}`, 'g');

    while ((match = pattern3.exec(text)) !== null) {
      const quantity = parseQuantity(match[1]);

      // Check if we already have this item with a size
      const alreadyCaptured = results.some(r => r.type === itemType);

      if (!alreadyCaptured) {
        results.push({
          type: itemType,
          size: 'M', // Default to medium
          quantity: quantity
        });
      }
    }
  }

  return results.length > 0 ? results : null;
}

/**
 * Extract gun/firearm from command
 *
 * @param {string} text - Lowercase command text
 * @returns {Object|null} Gun equipment object or null
 */
function extractGunItem(text) {
  const gunKeywords = ['gun', 'firearm', 'weapon', 'pistol', 'rifle', 'sidearm'];

  for (const keyword of gunKeywords) {
    if (text.includes(keyword)) {
      // Check for serial number in command
      const serialMatch = text.match(/serial\s*(?:number|#)?\s*:?\s*([A-Z0-9]+)/i);

      return {
        type: 'Gun',
        size: 'N/A',
        quantity: 1,
        serialNumber: serialMatch ? serialMatch[1].toUpperCase() : generateTemporarySerial()
      };
    }
  }

  return null;
}

/**
 * Parse quantity from text
 *
 * @param {string} text - Quantity text
 * @returns {number} Numeric quantity
 */
function parseQuantity(text) {
  const wordNumbers = {
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
  };

  const lower = text.toLowerCase();

  if (wordNumbers[lower]) {
    return wordNumbers[lower];
  }

  const num = parseInt(text);
  return isNaN(num) ? 1 : num;
}

/**
 * Normalize size to standard format
 *
 * @param {string} size - Size text
 * @returns {string} Normalized size
 */
function normalizeSize(size) {
  const sizeMap = {
    'xs': 'XS',
    'extra small': 'XS',
    's': 'S',
    'small': 'S',
    'm': 'M',
    'medium': 'M',
    'l': 'L',
    'large': 'L',
    'xl': 'XL',
    'extra large': 'XL',
    '2xl': '2XL',
    'xxl': '2XL',
    '3xl': '3XL',
    'xxxl': '3XL'
  };

  return sizeMap[size.toLowerCase()] || size.toUpperCase();
}

/**
 * Capitalize first letter of each word
 *
 * @param {string} text - Text to capitalize
 * @returns {string} Capitalized text
 */
function capitalizeWords(text) {
  return text.split(' ').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(' ');
}

/**
 * Generate a temporary serial number for guns
 * Should be replaced with actual serial number later
 *
 * @returns {string} Temporary serial number
 */
function generateTemporarySerial() {
  const timestamp = new Date().getTime();
  return 'TEMP' + timestamp.toString().slice(-8);
}

/**
 * Test the parser with sample commands
 * Run this function to test parsing
 */
function testNaturalLanguageParser() {
  const testCommands = [
    'Give Officer John Smith one large jacket',
    'Assign Sergeant Jane Doe 2 medium shirts and 1 firearm',
    'Officer Mike Johnson needs XL windbreaker and one gun serial SN123456',
    'Lieutenant Sarah Williams 3 small sweaters',
    'Assign Captain Robert Brown large jacket, medium shirt, and one weapon'
  ];

  Logger.log('Testing Natural Language Parser');
  Logger.log('================================');

  testCommands.forEach((command, index) => {
    Logger.log(`\nTest ${index + 1}: "${command}"`);
    const result = parseNaturalLanguageCommand(command);
    Logger.log('Result: ' + JSON.stringify(result, null, 2));
  });
}

// ============================================================================
// LLM INTEGRATION SECTION
// ============================================================================

/**
 * LLM-based parser for complex natural language understanding
 *
 * To use this, you need to:
 * 1. Sign up for an API key from OpenAI, Anthropic, or Google AI
 * 2. Store the API key in Script Properties (File > Project properties > Script properties)
 * 3. Uncomment the code below and replace the regex parser
 */

/*
function parseWithLLM(commandText) {
  const API_KEY = PropertiesService.getScriptProperties().getProperty('LLM_API_KEY');

  if (!API_KEY) {
    return parseNaturalLanguageCommand(commandText); // Fallback to regex
  }

  try {
    // Example for OpenAI API
    const prompt = `Extract structured data from this equipment assignment command:

Command: "${commandText}"

Return JSON with this exact structure:
{
  "firstName": "string",
  "lastName": "string",
  "rank": "string (Officer, Sergeant, Lieutenant, etc.)",
  "city": "string or Unknown",
  "equipment": [
    {
      "type": "string (Shirt, Sweater, Jacket, Windbreaker, Gun)",
      "size": "string (XS, S, M, L, XL, 2XL, 3XL, or N/A for guns)",
      "quantity": number,
      "serialNumber": "string (only for guns)"
    }
  ]
}`;

    const response = UrlFetchApp.fetch('https://api.openai.com/v1/chat/completions', {
      method: 'post',
      headers: {
        'Authorization': 'Bearer ' + API_KEY,
        'Content-Type': 'application/json'
      },
      payload: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a data extraction assistant. Always respond with valid JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1
      })
    });

    const result = JSON.parse(response.getContentText());
    const extractedData = JSON.parse(result.choices[0].message.content);

    return {
      success: true,
      data: extractedData
    };

  } catch (error) {
    Logger.log('LLM parsing error: ' + error.toString());
    return parseNaturalLanguageCommand(commandText); // Fallback to regex
  }
}
*/

/**
 * Alternative: Google Generative AI (Gemini)
 *
 * Uncomment to use Google's Gemini API instead
 */
/*
function parseWithGemini(commandText) {
  const API_KEY = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');

  if (!API_KEY) {
    return parseNaturalLanguageCommand(commandText);
  }

  const prompt = `Extract structured data from this command: "${commandText}".
Return JSON with fields: firstName, lastName, rank, city, equipment[{type, size, quantity, serialNumber}]`;

  const response = UrlFetchApp.fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`,
    {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    }
  );

  const result = JSON.parse(response.getContentText());
  const extractedData = JSON.parse(result.candidates[0].content.parts[0].text);

  return {
    success: true,
    data: extractedData
  };
}
*/
