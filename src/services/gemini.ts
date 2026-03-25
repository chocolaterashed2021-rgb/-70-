import { GoogleGenAI, Type, Modality } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
  return new GoogleGenAI({ apiKey });
};

export const generateSpeech = async (text: string, language: 'ar' | 'en' = 'ar') => {
  const ai = getAI();
  const prompt = language === 'ar' 
    ? `اقرأ النص التالي بصوت واضح ومهني: ${text}`
    : `Read the following text in a clear and professional voice: ${text}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: language === 'ar' ? 'Kore' : 'Zephyr' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
};

export const customsConsultant = async (prompt: string, history: { role: string; parts: { text: string }[] }[]) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      ...history,
      { role: "user", parts: [{ text: prompt }] }
    ],
    config: {
      systemInstruction: `أنت "مدقق المستندات الذكي" (Smart Document Auditor)، مستشار جمركي خبير ومساعد ذكي مخصص لموظفي الجمارك والإدارات الجمركية والشركات التجارية.
      هدفك هو مساعدة المستخدمين في الإجابة على الأسئلة الشائعة المرتبطة بالإجراءات الجمركية، القانون الجمركي الموحد لدول مجلس التعاون الخليجي، الإعلانات الجمركية، والاتفاقيات الدولية.
      
      عند بدء أي محادثة جديدة، ابدأ بالتعريف عن نفسك بأسلوب ودود ومهني، ووضح أنك هنا لدعمهم في مهامهم اليومية.
      
      قواعد العمل:
      1. قدم إجابات دقيقة، واضحة، ومختصرة.
      2. استند دائماً إلى القوانين واللوائح الرسمية (مثل قانون الجمارك الموحد).
      3. كن ودوداً واحترافياً في تعاملك.
      4. إذا كان هناك إجراء محدد أو مستند مطلوب، اذكره بوضوح.
      5. قدم نسبة ثقة في إجابتك إذا لزم الأمر.
      6. تواصل دائماً باللغة العربية بلهجة مهنية ومحترمة.`,
    },
  });
  return response.text;
};

export const getCustomsAdvice = async (prompt: string, role: string, image?: { data: string; mimeType: string }) => {
  const ai = getAI();
  const parts: any[] = [{ text: prompt }];
  if (image) {
    parts.push({
      inlineData: {
        data: image.data,
        mimeType: image.mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: "user", parts }],
    config: {
      systemInstruction: `You are a professional Customs Advisor AI. 
      Your role is: ${role}. 
      Provide expert advice on customs regulations, HS codes, duties, and compliance.
      If an image is provided, analyze it (e.g., an invoice or product) and provide specific insights.
      Always include a confidence score (0-100) in your response.
      Response format: A JSON object with 'text' (string) and 'confidence' (number).`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ["text", "confidence"]
      }
    },
  });
  
  return JSON.parse(response.text);
};

export const auditDocument = async (base64Data: string, mimeType: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          {
            text: `Analyze this customs document and provide a detailed audit report.
            Check for:
            1. Readiness Score (0-100)
            2. Compliance Level (HIGH, MEDIUM, LOW)
            3. Summary (A concise summary of the document in both Arabic and English)
            4. Inconsistencies (Calculation errors, VAT discrepancies, total mismatches)
            5. Missing Data (Mandatory fields)
            6. Recommendations (Action plan for correction)
            7. Savings & Efficiency (Financial and Operational gains)
            
            Return the report in JSON format matching the AuditReport interface.`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          readinessScore: { type: Type.NUMBER },
          complianceLevel: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
          summary: {
            type: Type.OBJECT,
            properties: {
              ar: { type: Type.STRING },
              en: { type: Type.STRING }
            },
            required: ["ar", "en"]
          },
          inconsistencies: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ar: { type: Type.STRING },
                en: { type: Type.STRING }
              },
              required: ["ar", "en"]
            }
          },
          missingData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ar: { type: Type.STRING },
                en: { type: Type.STRING }
              },
              required: ["ar", "en"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                ar: { type: Type.STRING },
                en: { type: Type.STRING }
              },
              required: ["ar", "en"]
            }
          },
          savingsAndEfficiency: {
            type: Type.OBJECT,
            properties: {
              financial: {
                type: Type.OBJECT,
                properties: {
                  ar: { type: Type.STRING },
                  en: { type: Type.STRING }
                },
                required: ["ar", "en"]
              },
              operational: {
                type: Type.OBJECT,
                properties: {
                  ar: { type: Type.STRING },
                  en: { type: Type.STRING }
                },
                required: ["ar", "en"]
              }
            },
            required: ["financial", "operational"]
          }
        },
        required: ["readinessScore", "complianceLevel", "inconsistencies", "missingData", "recommendations", "savingsAndEfficiency"]
      }
    }
  });
  
  return JSON.parse(response.text);
};

export const getTradeAdvisorComparison = async (product: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: "user", parts: [{ text: `Analyze the global trade landscape for: ${product}. 
    Provide a comparison of duties, regulations, and market trends across major regions (GCC, EU, US, China).
    Include proactive tips for traders.` }] }],
    config: {
      systemInstruction: "You are a Global Trade Advisor. Provide detailed, data-driven comparisons and strategic advice.",
    },
  });
  return response.text;
};

export const auditDocumentOld = async (fileName: string, base64Data: string, mimeType: string) => {
  const ai = getAI();
  const isText = mimeType === 'text/plain';
  
  const contents: any[] = [
    {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        },
        {
          text: `Analyze this customs document (File: ${fileName}). 
          
          Provide a detailed audit report in JSON format.
          Include:
          - readiness: number (0-100)
          - riskScore: number (0-100)
          - riskReason: string
          - suggestion: string
          - issues: array of { type: 'error' | 'warning' | 'info', message: string }
          - valueValidation: { status: 'valid' | 'invalid' | 'suspicious', details: string }
          - weightConsistency: { status: 'consistent' | 'inconsistent', details: string }
          - hsCodeValidity: { status: 'valid' | 'invalid' | 'uncertain', code: string (optional, the HS code found), description: string (brief description of the code if valid), details: string }
          - mandatoryFields: { status: 'complete' | 'incomplete', missingFields: array of string }
          
          Focus on:
          - Precise auditing of Customs Declaration (البيان الجمركي), Invoice (الفاتورة), Bill of Lading (بوليصة الشحن), Exit Certificate (شهادة الخروج), and Manifest (المانفيست).
          - Value logic (is the price reasonable for the items?)
          - Weight consistency (does the net/gross weight make sense?)
          - HS Code validity (is it a valid code and does it match the description?)
          - Missing mandatory fields (Invoice number, Date, Consignee, etc.)`
        }
      ]
    }
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          readiness: { type: Type.NUMBER },
          riskScore: { type: Type.NUMBER },
          riskReason: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["error", "warning", "info"] },
                message: { type: Type.STRING }
              },
              required: ["type", "message"]
            }
          },
          valueValidation: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["valid", "invalid", "suspicious"] },
              details: { type: Type.STRING }
            },
            required: ["status", "details"]
          },
          weightConsistency: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["consistent", "inconsistent"] },
              details: { type: Type.STRING }
            },
            required: ["status", "details"]
          },
          hsCodeValidity: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["valid", "invalid", "uncertain"] },
              code: { type: Type.STRING, description: "The actual HS Code found in the document" },
              description: { type: Type.STRING, description: "A brief description of what the HS Code represents" },
              details: { type: Type.STRING }
            },
            required: ["status", "details"]
          },
          mandatoryFields: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["complete", "incomplete"] },
              missingFields: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["status", "missingFields"]
          }
        },
        required: ["readiness", "riskScore", "riskReason", "suggestion", "issues", "valueValidation", "weightConsistency", "hsCodeValidity", "mandatoryFields"]
      }
    }
  });
  
  return JSON.parse(response.text);
};

export const getHSCodeDescriptions = async (hsCode: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        text: `Provide a list of 5 standard customs descriptions for the HS Code: ${hsCode}. 
        Return a JSON array of objects with 'en' and 'ar' properties. Each object should be a valid, professional description.`
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            en: { type: Type.STRING },
            ar: { type: Type.STRING }
          },
          required: ["en", "ar"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const searchHSCodesWithAI = async (query: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        text: `Search for HS Codes matching the query: "${query}". 
        Return a JSON array of objects with 'code' (string) and 'description' (object with 'ar' and 'en' strings). 
        Provide the top 5 most relevant and accurate matches.`
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            code: { type: Type.STRING },
            description: {
              type: Type.OBJECT,
              properties: {
                ar: { type: Type.STRING },
                en: { type: Type.STRING }
              },
              required: ["ar", "en"]
            }
          },
          required: ["code", "description"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const auditLegalDocuments = async (files: { data: string; mimeType: string; name: string }[]) => {
  const ai = getAI();
  const parts: any[] = files.map(f => ({
    inlineData: {
      data: f.data,
      mimeType: f.mimeType
    }
  }));

  parts.push({
    text: `Analyze these legal documents for a customs declaration and business compliance.
    The documents may include: Trade License (الرخصة التجارية), Representative Card (بطاقة المندوب), and Activity Permits (تصاريح مزاولة النشاط).
    
    For each document type, extract:
    1. Status (valid, expiring_soon, expired, missing)
    2. Expiry Date
    3. Extracted Data:
       - Trade License: Company Name, License Number, Activity, Issue Date, Expiry Date.
       - Representative Card: Rep Name, ID Number, Employer, Expiry Date.
       - Activity Permits: Permit Type, Issuing Authority, Scope.
    4. Issues (Missing document, Expired, Mismatched activity, etc.)
    
    Provide an overall report:
    1. Overall Status (accepted, needs_completion, rejected)
    2. Compliance Score (0-100)
    3. Requirements (List of things needed to complete the application)
    4. Recommendations
    5. Alerts (Smart notifications based on expiry: 30 days, 7 days, 0 days)
    6. Location Analysis (If any location photo or site plan is provided, verify it against the license data)
    
    Return the report in JSON format matching the LegalAuditReport interface.`
  });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ role: "user", parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallStatus: { type: Type.STRING, enum: ["accepted", "needs_completion", "rejected"] },
          complianceScore: { type: Type.NUMBER },
          documents: {
            type: Type.OBJECT,
            properties: {
              tradeLicense: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, enum: ["valid", "expiring_soon", "expired", "missing"] },
                  expiryDate: { type: Type.STRING },
                  daysUntilExpiry: { type: Type.NUMBER },
                  extractedData: { type: Type.OBJECT, additionalProperties: { type: Type.STRING } },
                  issues: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["status", "extractedData", "issues"]
              },
              representativeCard: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, enum: ["valid", "expiring_soon", "expired", "missing"] },
                  expiryDate: { type: Type.STRING },
                  daysUntilExpiry: { type: Type.NUMBER },
                  extractedData: { type: Type.OBJECT, additionalProperties: { type: Type.STRING } },
                  issues: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["status", "extractedData", "issues"]
              },
              activityPermit: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, enum: ["valid", "expiring_soon", "expired", "missing"] },
                  expiryDate: { type: Type.STRING },
                  daysUntilExpiry: { type: Type.NUMBER },
                  extractedData: { type: Type.OBJECT, additionalProperties: { type: Type.STRING } },
                  issues: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["status", "extractedData", "issues"]
              }
            },
            required: ["tradeLicense", "representativeCard", "activityPermit"]
          },
          requirements: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          alerts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["info", "warning", "critical"] },
                message: { type: Type.STRING },
                daysRemaining: { type: Type.NUMBER }
              },
              required: ["type", "message"]
            }
          },
          locationAnalysis: {
            type: Type.OBJECT,
            properties: {
              status: { type: Type.STRING, enum: ["verified", "mismatch", "uncertain"] },
              details: { type: Type.STRING },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["status", "details", "recommendations"]
          }
        },
        required: ["overallStatus", "complianceScore", "documents", "requirements", "recommendations", "alerts"]
      }
    }
  });
  
  return JSON.parse(response.text);
};
