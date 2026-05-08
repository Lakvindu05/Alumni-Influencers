const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Alumni Influencer API',
    version: '2.0.0',
    description:
      'REST API for the Alumni Influencer platform. Covers session-based authentication, ' +
      'alumni profile management, a blind daily bidding auction, featured-alumnus access, ' +
      'API key management with role-based permissions, and analytics endpoints for the ' +
      'university dashboard.'
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local development server' }
  ],
  tags: [
    { name: 'Auth',        description: 'Registration, login, email verification, and password reset' },
    { name: 'Profile',     description: 'Create and manage alumni profiles with credentials and employment history' },
    { name: 'Bids',        description: 'Blind daily auction — place, increase, and view bids' },
    { name: 'Public API',  description: 'Open endpoints — no authentication required' },
    { name: 'API Keys',    description: 'Manage API keys and role-based access for external clients' },
    { name: 'Client API',  description: 'Bearer-token protected endpoints for AR / third-party clients' },
    { name: 'Analytics',   description: 'University analytics dashboard (bearer token + roles required)' }
  ],

  // ─────────────────────────────────────────────────────────────────────────────
  // Components
  // ─────────────────────────────────────────────────────────────────────────────
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API Key',
        description: 'Pass the raw API key token in the Authorization header: `Bearer <token>`'
      }
    },

    schemas: {

      // ── Primitives ───────────────────────────────────────────────────────────
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Something went wrong.' },
          errors: { type: 'object', nullable: true, example: null }
        }
      },

      ValidationErrorResponse: {
        type: 'object',
        description: 'Returned when express-validator rejects one or more fields. The `errors` object is keyed by field name.',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed.' },
          errors: {
            type: 'object',
            additionalProperties: { type: 'string' },
            example: {
              email: 'Must be a valid email address.',
              password: 'Password must be at least 8 characters.'
            }
          }
        }
      },

      SuccessMessage: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Operation completed successfully.' }
        }
      },

      // ── Domain objects ────────────────────────────────────────────────────────
      User: {
        type: 'object',
        properties: {
          id:           { type: 'integer',   example: 1 },
          email:        { type: 'string',    example: 'test@eastminster.ac.uk' },
          first_name:   { type: 'string',    example: 'Lakvindu' },
          last_name:    { type: 'string',    example: 'Siri' },
          is_verified:  { type: 'boolean',   example: true },
          created_on:   { type: 'string', format: 'date-time', example: '2026-04-04T10:00:00.000Z' }
        }
      },

      Degree: {
        type: 'object',
        properties: {
          id:                  { type: 'integer', example: 1 },
          profile_id:          { type: 'integer', example: 1 },
          title:               { type: 'string', example: 'BEng Software Engineering' },
          institution_name:    { type: 'string', example: 'University of Westminster' },
          official_degree_url: { type: 'string', example: 'https://www.westminster.ac.uk' },
          completion_date:     { type: 'string', format: 'date', example: '2026-06-30' }
        }
      },

      Certification: {
        type: 'object',
        properties: {
          id:              { type: 'integer', example: 1 },
          profile_id:      { type: 'integer', example: 1 },
          title:           { type: 'string', example: 'AWS Cloud Practitioner' },
          provider:        { type: 'string', example: 'Amazon' },
          course_url:      { type: 'string', example: 'https://aws.amazon.com/certification' },
          completion_date: { type: 'string', format: 'date', example: '2025-08-01' }
        }
      },

      Licence: {
        type: 'object',
        properties: {
          id:              { type: 'integer', example: 1 },
          profile_id:      { type: 'integer', example: 1 },
          title:           { type: 'string', example: 'Driving Licence' },
          provider:        { type: 'string', example: 'Department of Motor Traffic' },
          body_url:        { type: 'string', example: 'https://example.com/licence' },
          completion_date: { type: 'string', format: 'date', example: '2025-01-01' }
        }
      },

      Course: {
        type: 'object',
        properties: {
          id:              { type: 'integer', example: 1 },
          profile_id:      { type: 'integer', example: 1 },
          title:           { type: 'string', example: 'Machine Learning Fundamentals' },
          provider:        { type: 'string', example: 'Coursera' },
          course_url:      { type: 'string', example: 'https://coursera.org/learn/ml' },
          completion_date: { type: 'string', format: 'date', example: '2025-03-01' }
        }
      },

      EmploymentHistory: {
        type: 'object',
        properties: {
          id:              { type: 'integer', example: 1 },
          profile_id:      { type: 'integer', example: 1 },
          company_name:    { type: 'string', example: 'TechGlobal' },
          job_title:       { type: 'string', example: 'Web Developer' },
          industry_sector: { type: 'string', example: 'Software' },
          start_date:      { type: 'string', format: 'date', example: '2024-01-01' },
          end_date:        { type: 'string', format: 'date', nullable: true, example: null },
          is_current:      { type: 'boolean', example: true }
        }
      },

      Profile: {
        type: 'object',
        properties: {
          id:                  { type: 'integer', example: 1 },
          user_id:             { type: 'integer', example: 1 },
          bio:                 { type: 'string', example: 'Software engineering student passionate about AI.' },
          linkedin_url:        { type: 'string', example: 'https://linkedin.com/in/lakvindu' },
          profile_image_path:  { type: 'string', example: '/uploads/profile-1-1778169184140.png' },
          current_role:        { type: 'string', example: 'Student Developer' },
          current_company:     { type: 'string', example: 'TechGlobal' },
          industry_sector:     { type: 'string', example: 'Software' },
          programme:           { type: 'string', example: 'BSc Computer Science' },
          graduation_date:     { type: 'string', format: 'date', example: '2026-06-30' },
          degrees:             { type: 'array', items: { $ref: '#/components/schemas/Degree' } },
          certifications:      { type: 'array', items: { $ref: '#/components/schemas/Certification' } },
          licences:            { type: 'array', items: { $ref: '#/components/schemas/Licence' } },
          courses:             { type: 'array', items: { $ref: '#/components/schemas/Course' } },
          employment_history:  { type: 'array', items: { $ref: '#/components/schemas/EmploymentHistory' } }
        }
      },

      Bid: {
        type: 'object',
        properties: {
          id:           { type: 'integer', example: 4 },
          user_id:      { type: 'integer', example: 1 },
          auction_date: { type: 'string', format: 'date', example: '2026-05-07' },
          bid_amount:   { type: 'string', example: '1500.00' },
          status:       { type: 'string', enum: ['winning', 'outbid', 'won', 'lost'], example: 'winning' },
          is_active:    { type: 'boolean', example: true },
          created_on:   { type: 'string', format: 'date-time', example: '2026-05-07T08:33:26.000Z' },
          updated_on:   { type: 'string', format: 'date-time', example: '2026-05-07T08:33:59.000Z' }
        }
      },

      FeaturedRecord: {
        type: 'object',
        properties: {
          id:            { type: 'integer', example: 2 },
          user_id:       { type: 'integer', example: 1 },
          bid_id:        { type: 'integer', example: 4 },
          bid_amount:    { type: 'string', example: '1500.00' },
          auction_date:  { type: 'string', format: 'date', example: '2026-05-07' },
          featured_date: { type: 'string', format: 'date', example: '2026-05-08' },
          created_on:    { type: 'string', format: 'date-time', example: '2026-05-07T09:24:19.000Z' }
        }
      },

      ApiKey: {
        type: 'object',
        properties: {
          id:          { type: 'integer', example: 1 },
          name:        { type: 'string', example: 'AR mobile client' },
          client_type: { type: 'string', example: 'ar-client' },
          roles: {
            type: 'array',
            items: { type: 'string' },
            example: ['read:alumni', 'read:analytics']
          },
          is_revoked:  { type: 'boolean', example: false },
          created_on:  { type: 'string', format: 'date-time', example: '2026-04-04T10:30:00.000Z' },
          revoked_on:  { type: 'string', format: 'date-time', nullable: true, example: null }
        }
      },

      ApiLog: {
        type: 'object',
        properties: {
          id:          { type: 'integer', example: 1 },
          api_key_id:  { type: 'integer', example: 1 },
          endpoint:    { type: 'string', example: '/api/client/featured-alumnus/today' },
          http_method: { type: 'string', example: 'GET' },
          status_code: { type: 'integer', example: 200 },
          used_on:     { type: 'string', format: 'date-time', example: '2026-04-04T11:00:00.000Z' }
        }
      },

      // ── Request bodies ────────────────────────────────────────────────────────
      RegisterRequest: {
        type: 'object',
        required: ['first_name', 'last_name', 'email', 'password'],
        properties: {
          first_name: { type: 'string', example: 'Lakvindu',                 description: 'Required. Max 100 characters.' },
          last_name:  { type: 'string', example: 'Siri',                     description: 'Required. Max 100 characters.' },
          email:      { type: 'string', format: 'email', example: 'test@eastminster.ac.uk', description: 'Required. Must be a valid email from eastminster.ac.uk or gmail.com.' },
          password:   { type: 'string', example: 'Test1234',                 description: 'Required. Min 8 characters, at least 1 number.' }
        }
      },

      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email:    { type: 'string', format: 'email', example: 'test@eastminster.ac.uk', description: 'Required. Must be a valid email.' },
          password: { type: 'string', example: 'Test1234',                               description: 'Required.' }
        }
      },

      ForgotPasswordRequest: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', format: 'email', example: 'test@eastminster.ac.uk', description: 'Required. Must be a valid email.' }
        }
      },

      ResetPasswordRequest: {
        type: 'object',
        required: ['password'],
        properties: {
          password: { type: 'string', example: 'Newpass123', description: 'Required. Min 8 characters, at least 1 number.' }
        }
      },

      ResendVerificationRequest: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', format: 'email', example: 'test@eastminster.ac.uk', description: 'Required. Must be a valid email.' }
        }
      },

      DegreeInput: {
        type: 'object',
        required: ['title', 'institution_name'],
        properties: {
          title:               { type: 'string', example: 'BEng Software Engineering' },
          institution_name:    { type: 'string', example: 'University of Westminster' },
          official_degree_url: { type: 'string', example: 'https://www.westminster.ac.uk' },
          completion_date:     { type: 'string', format: 'date', example: '2026-06-30' }
        }
      },

      CertificationInput: {
        type: 'object',
        required: ['title', 'provider'],
        properties: {
          title:           { type: 'string', example: 'AWS Cloud Practitioner' },
          provider:        { type: 'string', example: 'Amazon' },
          course_url:      { type: 'string', example: 'https://aws.amazon.com/certification' },
          completion_date: { type: 'string', format: 'date', example: '2025-08-01' }
        }
      },

      LicenceInput: {
        type: 'object',
        required: ['title', 'provider'],
        properties: {
          title:           { type: 'string', example: 'Driving Licence' },
          provider:        { type: 'string', example: 'Department of Motor Traffic' },
          body_url:        { type: 'string', example: 'https://example.com/licence' },
          completion_date: { type: 'string', format: 'date', example: '2025-01-01' }
        }
      },

      CourseInput: {
        type: 'object',
        required: ['title', 'provider'],
        properties: {
          title:           { type: 'string', example: 'Machine Learning Fundamentals' },
          provider:        { type: 'string', example: 'Coursera' },
          course_url:      { type: 'string', example: 'https://coursera.org/learn/ml' },
          completion_date: { type: 'string', format: 'date', example: '2025-03-01' }
        }
      },

      EmploymentHistoryInput: {
        type: 'object',
        required: ['company_name', 'job_title'],
        properties: {
          company_name:    { type: 'string', example: 'TechGlobal' },
          job_title:       { type: 'string', example: 'Web Developer' },
          industry_sector: { type: 'string', example: 'Software' },
          start_date:      { type: 'string', format: 'date', example: '2024-01-01' },
          end_date:        { type: 'string', format: 'date', nullable: true, example: null },
          is_current:      { type: 'boolean', example: false }
        }
      },

      ProfileRequest: {
        type: 'object',
        properties: {
          bio:              { type: 'string', example: 'Software engineering student passionate about AI.' },
          linkedin_url:     { type: 'string', example: 'https://linkedin.com/in/lakvindu' },
          current_role:     { type: 'string', example: 'Student Developer' },
          current_company:  { type: 'string', example: 'TechGlobal' },
          industry_sector:  { type: 'string', example: 'Software' },
          programme:        { type: 'string', example: 'BSc Computer Science' },
          graduation_date:  { type: 'string', format: 'date', example: '2026-06-30' },
          degrees:             { type: 'array', items: { $ref: '#/components/schemas/DegreeInput' } },
          certifications:      { type: 'array', items: { $ref: '#/components/schemas/CertificationInput' } },
          licences:            { type: 'array', items: { $ref: '#/components/schemas/LicenceInput' } },
          courses:             { type: 'array', items: { $ref: '#/components/schemas/CourseInput' } },
          employment_history:  { type: 'array', items: { $ref: '#/components/schemas/EmploymentHistoryInput' } }
        }
      },

      BidRequest: {
        type: 'object',
        required: ['bid_amount'],
        properties: {
          bid_amount: { type: 'number', example: 1500, description: 'Required. Must be a positive number greater than 0, and higher than the current bid.' }
        }
      },

      FinalizeAuctionRequest: {
        type: 'object',
        properties: {
          auction_date: {
            type: 'string',
            format: 'date',
            example: '2026-05-06',
            description: 'Optional. Defaults to yesterday if omitted. Must be a valid YYYY-MM-DD date.'
          }
        }
      },

      CreateApiKeyRequest: {
        type: 'object',
        required: ['name', 'client_type', 'roles'],
        properties: {
          name:        { type: 'string', example: 'AR mobile client', description: 'Required. Max 100 characters.' },
          client_type: { type: 'string', example: 'ar-client',        description: 'Required. Max 100 characters.' },
          roles: {
            type: 'array',
            description: 'Required. Non-empty array of roles to assign. Each value must be one of the valid roles listed.',
            items: {
              type: 'string',
              enum: ['read:alumni', 'read:analytics', 'read:alumni_of_day', 'read:donations', 'read:bids']
            },
            example: ['read:alumni', 'read:analytics']
          }
        }
      },

      // ── Responses ─────────────────────────────────────────────────────────────
      RegisterResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Registration successful. Please verify your email before logging in.' },
          data: {
            type: 'object',
            properties: {
              user:               { $ref: '#/components/schemas/User' },
              verification_token: { type: 'string', example: '026d6e532076a18f778f1bd7bee6bae3f1bbd39abfcff3e790c477480618cf44' }
            }
          }
        }
      },

      LoginResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Login successful.' },
          data: {
            type: 'object',
            properties: { user: { $ref: '#/components/schemas/User' } }
          }
        }
      },

      CurrentUserResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Authenticated user retrieved successfully.' },
          data: {
            type: 'object',
            properties: { user: { $ref: '#/components/schemas/User' } }
          }
        }
      },

      ProfileResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Profile retrieved successfully.' },
          data: {
            type: 'object',
            properties: { profile: { $ref: '#/components/schemas/Profile' } }
          }
        }
      },

      BidResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: "Bid submitted successfully for tomorrow's featured slot." },
          data: {
            type: 'object',
            properties: {
              auction_date:  { type: 'string', format: 'date', example: '2026-05-07' },
              featured_date: { type: 'string', format: 'date', example: '2026-05-08' },
              bid:           { $ref: '#/components/schemas/Bid' }
            }
          }
        }
      },

      BidMeResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: "Today's bid retrieved." },
          data: {
            type: 'object',
            properties: {
              auction_date:      { type: 'string', format: 'date', example: '2026-05-07' },
              featured_date:     { type: 'string', format: 'date', example: '2026-05-08' },
              bid:               { $ref: '#/components/schemas/Bid' },
              monthly_wins:      { type: 'integer', example: 1 },
              bonus_slots:       { type: 'integer', example: 0 },
              allowed_wins:      { type: 'integer', example: 3 },
              remaining_slots:   { type: 'integer', example: 2 }
            }
          }
        }
      },

      BidHistoryResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Bid history retrieved.' },
          data: {
            type: 'object',
            properties: {
              bids: { type: 'array', items: { $ref: '#/components/schemas/Bid' } }
            }
          }
        }
      },

      FeaturedAlumnusResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Featured alumnus retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              featured_date: { type: 'string', format: 'date', example: '2026-05-08' },
              featured_alumnus: {
                type: 'object',
                properties: {
                  user:            { $ref: '#/components/schemas/User' },
                  profile:         { $ref: '#/components/schemas/Profile' },
                  featured_record: { $ref: '#/components/schemas/FeaturedRecord' },
                  winning_bid:     { $ref: '#/components/schemas/Bid' }
                }
              }
            }
          }
        }
      },

      ApiKeyResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'API key created successfully.' },
          data: {
            type: 'object',
            properties: {
              api_key: {
                allOf: [
                  { $ref: '#/components/schemas/ApiKey' },
                  {
                    type: 'object',
                    properties: {
                      token: { type: 'string', example: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2', description: 'Only returned once — store it securely' }
                    }
                  }
                ]
              }
            }
          }
        }
      },

      ApiKeysListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'API keys retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              api_keys: { type: 'array', items: { $ref: '#/components/schemas/ApiKey' } }
            }
          }
        }
      },

      ApiKeyUsageResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'API usage retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              api_keys: {
                type: 'array',
                items: {
                  allOf: [
                    { $ref: '#/components/schemas/ApiKey' },
                    {
                      type: 'object',
                      properties: {
                        usage_count: { type: 'integer', example: 14 },
                        logs: { type: 'array', items: { $ref: '#/components/schemas/ApiLog' } }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      },

      OverviewResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Overview retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              total_users:    { type: 'integer', example: 120 },
              verified_users: { type: 'integer', example: 98 },
              total_profiles: { type: 'integer', example: 87 },
              total_bids:     { type: 'integer', example: 42 }
            }
          }
        }
      },

      AlumniListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Alumni list retrieved.' },
          data: {
            type: 'object',
            properties: {
              alumni: { type: 'array', items: { $ref: '#/components/schemas/Profile' } },
              pagination: {
                type: 'object',
                properties: {
                  total:        { type: 'integer', example: 87 },
                  page:         { type: 'integer', example: 1 },
                  limit:        { type: 'integer', example: 20 },
                  total_pages:  { type: 'integer', example: 5 }
                }
              }
            }
          }
        }
      },

      SkillsGapResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Skills gap data retrieved.' },
          data: {
            type: 'object',
            properties: {
              certifications: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title:    { type: 'string', example: 'AWS Cloud Practitioner' },
                    provider: { type: 'string', example: 'Amazon' },
                    count:    { type: 'integer', example: 14 }
                  }
                }
              },
              courses: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title:    { type: 'string', example: 'Machine Learning Fundamentals' },
                    provider: { type: 'string', example: 'Coursera' },
                    count:    { type: 'integer', example: 9 }
                  }
                }
              },
              licences: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title:    { type: 'string', example: 'Driving Licence' },
                    provider: { type: 'string', example: 'DVLA' },
                    count:    { type: 'integer', example: 5 }
                  }
                }
              }
            }
          }
        }
      },

      SectorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Employment by sector retrieved.' },
          data: {
            type: 'object',
            properties: {
              sectors: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    sector: { type: 'string', example: 'Software' },
                    count:  { type: 'integer', example: 32 }
                  }
                }
              }
            }
          }
        }
      },

      JobTitlesResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Job titles retrieved.' },
          data: {
            type: 'object',
            properties: {
              job_titles: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string', example: 'Software Engineer' },
                    count: { type: 'integer', example: 18 }
                  }
                }
              }
            }
          }
        }
      },

      TopEmployersResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Top employers retrieved.' },
          data: {
            type: 'object',
            properties: {
              employers: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    company: { type: 'string', example: 'TechGlobal' },
                    count:   { type: 'integer', example: 11 }
                  }
                }
              }
            }
          }
        }
      },

      GraduationTrendsResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Graduation trends retrieved.' },
          data: {
            type: 'object',
            properties: {
              trends: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    year:  { type: 'string', example: '2024' },
                    count: { type: 'integer', example: 23 }
                  }
                }
              }
            }
          }
        }
      },

      ProgrammeDistributionResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Programme distribution retrieved.' },
          data: {
            type: 'object',
            properties: {
              programmes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    programme: { type: 'string', example: 'BSc Computer Science' },
                    count:     { type: 'integer', example: 28 }
                  }
                }
              }
            }
          }
        }
      },

      ProgrammesListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Programmes retrieved.' },
          data: {
            type: 'object',
            properties: {
              programmes: {
                type: 'array',
                items: { type: 'string' },
                example: ['BSc Computer Science', 'BEng Software Engineering', 'MSc Data Science']
              }
            }
          }
        }
      },

      BidStatsResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Bid stats retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              total_bids:  { type: 'integer', example: 42 },
              active_bids: { type: 'integer', example: 5 },
              won_bids:    { type: 'integer', example: 12 },
              recent_winners: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    featured_date: { type: 'string', format: 'date', example: '2026-05-06' },
                    bid_amount:    { type: 'string', example: '1500.00' },
                    name:          { type: 'string', example: 'Lakvindu Siri' }
                  }
                }
              }
            }
          }
        }
      },

      RegistrationTrendsResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Registration trends retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              trends: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    month: { type: 'string', example: '2025-03' },
                    count: { type: 'integer', example: 14 }
                  }
                }
              }
            }
          }
        }
      },

      SectorsByProgrammeResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Sectors by programme retrieved successfully.' },
          data: {
            type: 'object',
            properties: {
              programmes: { type: 'array', items: { type: 'string' }, example: ['BSc Computer Science', 'MSc Data Science'] },
              sectors:    { type: 'array', items: { type: 'string' }, example: ['Technology', 'Finance', 'Healthcare'] },
              data: {
                type: 'object',
                additionalProperties: { type: 'array', items: { type: 'integer' } },
                example: { Technology: [12, 8], Finance: [4, 6], Healthcare: [2, 3] }
              }
            }
          }
        }
      }
    }
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // Paths
  // ─────────────────────────────────────────────────────────────────────────────
  paths: {

    // ── Auth ──────────────────────────────────────────────────────────────────
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new alumni user',
        description: 'Creates an account and sends a verification email. The user must verify before logging in. Only `eastminster.ac.uk` and `gmail.com` addresses are accepted. **Validated fields:** `first_name`, `last_name`, `email`, `password`.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } }
        },
        responses: {
          201: { description: 'Account created — verification email sent', content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterResponse' } } } },
          400: { description: 'Validation failed — field errors returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          409: { description: 'Email already registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/auth/verify-email/{token}': {
      get: {
        tags: ['Auth'],
        summary: 'Verify email address using the token from the verification email',
        description: 'Tokens are single-use and expire after 24 hours. The frontend handles rendering the result page.',
        parameters: [
          { in: 'path', name: 'token', required: true, schema: { type: 'string' }, description: 'Raw hex token from the verification email link' }
        ],
        responses: {
          200: { description: 'Email verified — account is now active', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          400: { description: 'Token invalid, already used, or expired', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/auth/resend-verification': {
      post: {
        tags: ['Auth'],
        summary: 'Resend the email verification link',
        description: '**Validated fields:** `email` (required, valid email).',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ResendVerificationRequest' } } }
        },
        responses: {
          200: { description: 'New verification email sent', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          400: { description: 'Validation failed, or email already verified', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          404: { description: 'No account found for that email', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in with email and password',
        description: 'Creates a server-side session and sets a `connect.sid` cookie. The user must have a verified email. **Validated fields:** `email`, `password`.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } }
        },
        responses: {
          200: { description: 'Login successful — session cookie set', content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } } },
          400: { description: 'Validation failed — missing or invalid fields', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Invalid email or password', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Email not yet verified', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Destroy the current session',
        responses: {
          200: { description: 'Logged out successfully', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } }
        }
      }
    },

    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the currently authenticated user',
        description: 'Reads from the active session — no body required.',
        responses: {
          200: { description: 'Authenticated user returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/CurrentUserResponse' } } } },
          401: { description: 'No active session', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request a password reset link',
        description: 'Sends a reset email if the account exists. Always returns 200 to prevent email enumeration. Tokens expire after 1 hour. **Validated fields:** `email` (required, valid email).',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ForgotPasswordRequest' } } }
        },
        responses: {
          200: { description: 'Reset email sent (if account exists)', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          400: { description: 'Validation failed — invalid email format', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
        }
      }
    },

    '/api/auth/reset-password/{token}': {
      post: {
        tags: ['Auth'],
        summary: 'Set a new password using a reset token',
        description: 'Tokens are single-use and expire after 1 hour. All other active reset tokens for the user are invalidated on success. **Validated fields:** `password` (min 8 chars, at least 1 number).',
        parameters: [
          { in: 'path', name: 'token', required: true, schema: { type: 'string' }, description: 'Raw hex token from the reset email link' }
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ResetPasswordRequest' } } }
        },
        responses: {
          200: { description: 'Password updated successfully', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          400: { description: 'Validation failed, or token invalid/expired', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } }
        }
      }
    },

    // ── Profile ───────────────────────────────────────────────────────────────
    '/api/profile': {
      post: {
        tags: ['Profile'],
        summary: 'Create a new alumni profile',
        description: 'Send as `multipart/form-data` to include a profile image, or as `application/json` for text fields only. Each user may only have one profile. **Validated:** `bio` (max 1000), `linkedin_url` (valid URL), `graduation_date` (YYYY-MM-DD), nested array items require `title`/`institution_name`/`provider`/`company_name` where applicable.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ProfileRequest' },
                  { type: 'object', properties: { profile_image: { type: 'string', format: 'binary', description: 'Profile photo (JPEG / PNG, max 5 MB)' } } }
                ]
              }
            },
            'application/json': { schema: { $ref: '#/components/schemas/ProfileRequest' } }
          }
        },
        responses: {
          201: { description: 'Profile created', content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfileResponse' } } } },
          400: { description: 'Validation failed — field errors returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'Profile already exists for this user', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/profile/me': {
      get: {
        tags: ['Profile'],
        summary: "Get the authenticated user's profile",
        responses: {
          200: { description: 'Profile returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfileResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'No profile found for this user', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      put: {
        tags: ['Profile'],
        summary: "Update the authenticated user's profile",
        description: 'Replaces all sub-arrays (degrees, certs, etc.) with the values sent. Send as `multipart/form-data` to update the profile image. Same validation rules as POST `/api/profile`.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ProfileRequest' },
                  { type: 'object', properties: { profile_image: { type: 'string', format: 'binary', description: 'Profile photo (JPEG / PNG, max 5 MB)' } } }
                ]
              }
            },
            'application/json': { schema: { $ref: '#/components/schemas/ProfileRequest' } }
          }
        },
        responses: {
          200: { description: 'Profile updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfileResponse' } } } },
          400: { description: 'Validation failed — field errors returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Profile not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      delete: {
        tags: ['Profile'],
        summary: "Delete the authenticated user's profile and all associated data",
        responses: {
          200: { description: 'Profile deleted', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Profile not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    // ── Bids ──────────────────────────────────────────────────────────────────
    '/api/bids': {
      post: {
        tags: ['Bids'],
        summary: "Place a bid in today's auction for tomorrow's featured slot",
        description: 'Blind auction — users cannot see other bids. Only one bid per user per day. A user may be featured at most 3 times per month (+ bonus slots from alumni events). **Validated fields:** `bid_amount` (required, positive number > 0).',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BidRequest' } } }
        },
        responses: {
          200: { description: 'Bid placed successfully', content: { 'application/json': { schema: { $ref: '#/components/schemas/BidResponse' } } } },
          400: { description: 'Validation failed, already bid today, or amount not higher than current bid', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Monthly featured slot limit reached', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/bids/me': {
      get: {
        tags: ['Bids'],
        summary: "Get the authenticated user's active bid for today's auction",
        description: 'Also returns the user\'s monthly allowance (wins used, bonus slots, remaining slots).',
        responses: {
          200: { description: "Today's bid and allowance returned", content: { 'application/json': { schema: { $ref: '#/components/schemas/BidMeResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'No bid placed today', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/bids/me/history': {
      get: {
        tags: ['Bids'],
        summary: "Get the authenticated user's full bid history",
        responses: {
          200: { description: 'Bid history returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/BidHistoryResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/bids/{id}': {
      put: {
        tags: ['Bids'],
        summary: 'Increase an existing bid',
        description: 'The new amount must be strictly higher than the current bid amount. **Validated fields:** `bid_amount` (required, positive number > 0).',
        parameters: [
          { in: 'path', name: 'id', required: true, schema: { type: 'integer' }, description: 'ID of the bid to update' }
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/BidRequest' } } }
        },
        responses: {
          200: { description: 'Bid increased', content: { 'application/json': { schema: { $ref: '#/components/schemas/BidResponse' } } } },
          400: { description: 'Validation failed, or new amount not higher than current', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Bid not found or does not belong to this user', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/bids/finalize': {
      post: {
        tags: ['Bids'],
        summary: 'Manually trigger auction finalization',
        description: 'Marks the winning bid as `won`, all others as `lost`, and creates the FeaturedHistory record. Runs automatically at midnight (Asia/Colombo) via cron — this endpoint is for manual/testing use. **Validated fields:** `auction_date` (optional, YYYY-MM-DD).',
        requestBody: {
          required: false,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/FinalizeAuctionRequest' } } }
        },
        responses: {
          201: { description: 'Auction finalized — featured record created', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          400: { description: 'Validation failed — invalid auction_date format', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'No active bids found for that date', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    // ── Public API ────────────────────────────────────────────────────────────
    '/api/public/featured-alumnus/today': {
      get: {
        tags: ['Public API'],
        summary: "Get today's featured alumnus — no authentication required",
        description: 'Returns the full profile, credentials, and winning bid for the alumnus featured today. Returns 404 if no one won the previous day\'s auction.',
        responses: {
          200: { description: 'Featured alumnus returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/FeaturedAlumnusResponse' } } } },
          404: { description: 'No featured alumnus for today', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    // ── API Keys ──────────────────────────────────────────────────────────────
    '/api/keys': {
      post: {
        tags: ['API Keys'],
        summary: 'Create a new API key',
        description: 'The raw token is returned **once** in the response — store it immediately. Subsequent requests only return the masked key metadata. **Validated fields:** `name` (required, max 100), `client_type` (required, max 100), `roles` (required non-empty array, each value must be a valid role).',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateApiKeyRequest' } } }
        },
        responses: {
          201: { description: 'Key created — token returned once', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKeyResponse' } } } },
          400: { description: 'Validation failed — missing fields or invalid role values', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      get: {
        tags: ['API Keys'],
        summary: "List all API keys for the authenticated user",
        responses: {
          200: { description: 'Key list returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKeysListResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/keys/usage': {
      get: {
        tags: ['API Keys'],
        summary: 'Get usage logs for all API keys belonging to the authenticated user',
        responses: {
          200: { description: 'Usage logs returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKeyUsageResponse' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/keys/{id}': {
      delete: {
        tags: ['API Keys'],
        summary: 'Revoke an API key',
        description: 'Revoked keys are rejected immediately by all protected endpoints.',
        parameters: [
          { in: 'path', name: 'id', required: true, schema: { type: 'integer' }, description: 'API key ID to revoke' }
        ],
        responses: {
          200: { description: 'Key revoked', content: { 'application/json': { schema: { $ref: '#/components/schemas/SuccessMessage' } } } },
          401: { description: 'Authentication required', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'Key not found or does not belong to this user', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    // ── Client API ────────────────────────────────────────────────────────────
    '/api/client/featured-alumnus/today': {
      get: {
        tags: ['Client API'],
        summary: "Get today's featured alumnus using a bearer API key",
        description: 'Requires a valid, non-revoked API key with the `read:alumni_of_day` role. Every call is logged for usage analytics.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Featured alumnus returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/FeaturedAlumnusResponse' } } } },
          401: { description: 'Bearer token missing, invalid, or revoked', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'API key missing required role: read:alumni_of_day', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          404: { description: 'No featured alumnus for today', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    // ── Analytics ─────────────────────────────────────────────────────────────
    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Platform overview — total users, verified users, profiles, and bids',
        description: 'Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Overview stats returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/OverviewResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/alumni': {
      get: {
        tags: ['Analytics'],
        summary: 'Paginated alumni list with optional filters',
        description: 'Requires role: `read:alumni`. **Validated query params:** `graduation_year` (integer 1900–present+10), `limit` (integer 1–1000), `page` (positive integer).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',        schema: { type: 'string' },              example: 'BSc Computer Science', description: 'Filter by programme name' },
          { in: 'query', name: 'graduation_year',  schema: { type: 'integer' },             example: 2025,                   description: 'Filter by graduation year' },
          { in: 'query', name: 'industry_sector',  schema: { type: 'string' },              example: 'Software',             description: 'Filter by industry sector' },
          { in: 'query', name: 'limit',            schema: { type: 'integer', default: 20 },                                  description: 'Records per page (20 / 100 / 500)' },
          { in: 'query', name: 'page',             schema: { type: 'integer', default: 1  },                                  description: 'Page number (1-based)' }
        ],
        responses: {
          200: { description: 'Alumni list returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/AlumniListResponse' } } } },
          400: { description: 'Validation failed — invalid query param values', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:alumni', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/alumni/export': {
      get: {
        tags: ['Analytics'],
        summary: 'Export the filtered alumni list as a CSV file',
        description: 'Respects the same filters and limit/page as `/analytics/alumni`. Requires role: `read:alumni`. **Validated query params:** `graduation_year`, `limit`, `page` (same rules as `/alumni`).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',       schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } },
          { in: 'query', name: 'industry_sector', schema: { type: 'string' } },
          { in: 'query', name: 'limit',           schema: { type: 'integer', default: 20 }, description: 'Max rows in the CSV' },
          { in: 'query', name: 'page',            schema: { type: 'integer', default: 1 } }
        ],
        responses: {
          200: { description: 'CSV file download', content: { 'text/csv': { schema: { type: 'string', format: 'binary' } } } },
          400: { description: 'Validation failed — invalid query param values', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:alumni', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/skills-gap': {
      get: {
        tags: ['Analytics'],
        summary: 'Most common certifications, courses, and licences held by alumni',
        description: 'Useful for identifying skills gaps. Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',       schema: { type: 'string' },  example: 'BSc Computer Science' },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' }, example: 2025 }
        ],
        responses: {
          200: { description: 'Skills gap data returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/SkillsGapResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/employment-by-sector': {
      get: {
        tags: ['Analytics'],
        summary: 'Alumni count grouped by industry sector',
        description: 'Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',       schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Sector breakdown returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/SectorResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/job-titles': {
      get: {
        tags: ['Analytics'],
        summary: 'Most common job titles held by alumni',
        description: 'Requires role: `read:analytics`. **Validated query params:** `limit` (integer 1–100), `graduation_year` (integer 1900–present+10).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',       schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } },
          { in: 'query', name: 'limit',           schema: { type: 'integer', default: 10 }, description: 'Max number of titles to return' }
        ],
        responses: {
          200: { description: 'Job titles returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/JobTitlesResponse' } } } },
          400: { description: 'Validation failed — invalid query param values', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/top-employers': {
      get: {
        tags: ['Analytics'],
        summary: 'Top employers ranked by number of alumni employed',
        description: 'Requires role: `read:analytics`. **Validated query params:** `limit` (integer 1–100), `graduation_year` (integer 1900–present+10).',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme',       schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } },
          { in: 'query', name: 'limit',           schema: { type: 'integer', default: 10 }, description: 'Max number of employers to return' }
        ],
        responses: {
          200: { description: 'Top employers returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/TopEmployersResponse' } } } },
          400: { description: 'Validation failed — invalid query param values', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationErrorResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/graduation-trends': {
      get: {
        tags: ['Analytics'],
        summary: 'Number of alumni who graduated per year',
        description: 'Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Graduation trends returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/GraduationTrendsResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/programme-distribution': {
      get: {
        tags: ['Analytics'],
        summary: 'Alumni count grouped by programme',
        description: 'Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Programme distribution returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ProgrammeDistributionResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/programmes': {
      get: {
        tags: ['Analytics'],
        summary: 'Distinct list of all programme names — used to populate filter dropdowns',
        description: 'Requires role: `read:alumni`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Programme list returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/ProgrammesListResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:alumni', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/bids': {
      get: {
        tags: ['Analytics'],
        summary: 'Bid statistics and the 5 most recent featured winners',
        description: 'Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Bid stats returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/BidStatsResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/registration-trends': {
      get: {
        tags: ['Analytics'],
        summary: 'Monthly new-user registrations — platform growth over time',
        description: 'Groups users by `DATE_FORMAT(created_at, \'%Y-%m\')` and returns a count per month in ascending chronological order. Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Registration trends returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/RegistrationTrendsResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },

    '/api/analytics/sectors-by-programme': {
      get: {
        tags: ['Analytics'],
        summary: 'Industry sector breakdown per programme — "where do graduates end up?" stacked bar data',
        description: 'Returns the top 8 industry sectors (by total alumni count) with per-programme breakdowns. The `data` object is keyed by sector name; each value is an array aligned to the `programmes` array. Requires role: `read:analytics`',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Sectors by programme matrix returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/SectorsByProgrammeResponse' } } } },
          401: { description: 'Invalid or missing bearer token', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          403: { description: 'Missing role: read:analytics', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    }
  }
};

module.exports = swaggerDocument;
