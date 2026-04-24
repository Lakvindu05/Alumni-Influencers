const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Alumni Influencer API',
    version: '1.0.0',
    description:
      'API for alumni authentication, profile management, blind bidding, featured alumnus access, API key security, and client access.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server'
    }
  ],
  tags: [
    { name: 'Auth', description: 'Authentication and account management' },
    { name: 'Profile', description: 'Alumni profile management' },
    { name: 'Bids', description: 'Blind bidding and auction finalization' },
    { name: 'Public API', description: 'Open public endpoints' },
    { name: 'API Keys', description: 'API key creation and management' },
    { name: 'Client API', description: 'Bearer-token protected client endpoints' },
    { name: 'Analytics', description: 'University analytics dashboard endpoints (bearer token required)' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API Key'
      }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Something went wrong.' },
          errors: {
            type: 'object',
            nullable: true,
            example: null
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

      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          email: { type: 'string', example: 'test@eastminster.ac.uk' },
          first_name: { type: 'string', example: 'Lakvindu' },
          last_name: { type: 'string', example: 'Siri' },
          is_verified: { type: 'boolean', example: true },
          created_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T10:00:00.000Z'
          }
        }
      },

      Degree: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          profile_id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'BEng Software Engineering' },
          institution_name: { type: 'string', example: 'University of Westminster' },
          official_degree_url: {
            type: 'string',
            example: 'https://www.westminster.ac.uk'
          },
          completion_date: { type: 'string', format: 'date', example: '2026-06-30' }
        }
      },

      Certification: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          profile_id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'AWS Cloud Practitioner' },
          provider: { type: 'string', example: 'Amazon' },
          course_url: { type: 'string', example: 'https://aws.amazon.com' },
          completion_date: { type: 'string', format: 'date', example: '2025-08-01' }
        }
      },

      Licence: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          profile_id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Driving Licence' },
          provider: { type: 'string', example: 'Department of Motor Traffic' },
          body_url: { type: 'string', example: 'https://example.com/licence' },
          completion_date: { type: 'string', format: 'date', example: '2025-01-01' }
        }
      },

      Course: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          profile_id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Machine Learning Fundamentals' },
          provider: { type: 'string', example: 'Coursera' },
          course_url: { type: 'string', example: 'https://coursera.org' },
          completion_date: { type: 'string', format: 'date', example: '2025-03-01' }
        }
      },

      EmploymentHistory: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          profile_id: { type: 'integer', example: 1 },
          company_name: { type: 'string', example: 'TechincGlobal' },
          job_title: { type: 'string', example: 'Web Developer' },
          start_date: { type: 'string', format: 'date', example: '2024-01-01' },
          end_date: {
            type: 'string',
            format: 'date',
            nullable: true,
            example: null
          }
        }
      },

      Profile: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          user_id: { type: 'integer', example: 1 },
          bio: { type: 'string', example: 'Software engineering student' },
          linkedin_url: {
            type: 'string',
            example: 'https://linkedin.com/in/lakvindu'
          },
          profile_image_path: { type: 'string', example: '/images/profile.png' },
          current_role: { type: 'string', example: 'Student Developer' },
          current_company: { type: 'string', example: 'TechincGlobal' },
          industry_sector: { type: 'string', example: 'Software' },
          programme: { type: 'string', example: 'BSc Computer Science' },
          graduation_date: { type: 'string', format: 'date', example: '2026-06-30' },
          degrees: {
            type: 'array',
            items: { $ref: '#/components/schemas/Degree' }
          },
          certifications: {
            type: 'array',
            items: { $ref: '#/components/schemas/Certification' }
          },
          licences: {
            type: 'array',
            items: { $ref: '#/components/schemas/Licence' }
          },
          courses: {
            type: 'array',
            items: { $ref: '#/components/schemas/Course' }
          },
          employment_history: {
            type: 'array',
            items: { $ref: '#/components/schemas/EmploymentHistory' }
          }
        }
      },

      Bid: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 4 },
          user_id: { type: 'integer', example: 1 },
          auction_date: { type: 'string', format: 'date', example: '2026-04-04' },
          bid_amount: { type: 'string', example: '1500.00' },
          status: { type: 'string', example: 'winning' },
          is_active: { type: 'boolean', example: true },
          created_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T08:33:26.000Z'
          },
          updated_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T08:33:59.000Z'
          }
        }
      },

      FeaturedRecord: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 2 },
          user_id: { type: 'integer', example: 1 },
          bid_id: { type: 'integer', example: 4 },
          bid_amount: { type: 'string', example: '1500.00' },
          auction_date: { type: 'string', format: 'date', example: '2026-04-04' },
          featured_date: { type: 'string', format: 'date', example: '2026-04-05' },
          created_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T09:24:19.000Z'
          }
        }
      },

      ApiKey: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'AR mobile client' },
          client_type: { type: 'string', example: 'ar-client' },
          is_revoked: { type: 'boolean', example: false },
          created_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T10:30:00.000Z'
          },
          revoked_on: {
            type: 'string',
            format: 'date-time',
            nullable: true,
            example: null
          }
        }
      },

      ApiLog: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          api_key_id: { type: 'integer', example: 1 },
          endpoint: {
            type: 'string',
            example: '/api/client/featured-alumnus/today'
          },
          http_method: { type: 'string', example: 'GET' },
          status_code: { type: 'integer', example: 200 },
          used_on: {
            type: 'string',
            format: 'date-time',
            example: '2026-04-04T11:00:00.000Z'
          }
        }
      },

      RegisterRequest: {
        type: 'object',
        required: ['first_name', 'last_name', 'email', 'password'],
        properties: {
          first_name: { type: 'string', example: 'Lakvindu' },
          last_name: { type: 'string', example: 'Siri' },
          email: { type: 'string', example: 'test@eastminster.ac.uk' },
          password: { type: 'string', example: 'Test1234' }
        }
      },

      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'test@eastminster.ac.uk' },
          password: { type: 'string', example: 'Test1234' }
        }
      },

      ForgotPasswordRequest: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', example: 'test@eastminster.ac.uk' }
        }
      },

      ResetPasswordRequest: {
        type: 'object',
        required: ['password'],
        properties: {
          password: { type: 'string', example: 'Newpass123' }
        }
      },

      DegreeInput: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'BEng Software Engineering' },
          institution_name: { type: 'string', example: 'University of Westminster' },
          official_degree_url: {
            type: 'string',
            example: 'https://www.westminster.ac.uk'
          },
          completion_date: { type: 'string', format: 'date', example: '2026-06-30' }
        }
      },

      CertificationInput: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'AWS Cloud Practitioner' },
          provider: { type: 'string', example: 'Amazon' },
          course_url: { type: 'string', example: 'https://aws.amazon.com' },
          completion_date: { type: 'string', format: 'date', example: '2025-08-01' }
        }
      },

      LicenceInput: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'Driving Licence' },
          provider: { type: 'string', example: 'Department of Motor Traffic' },
          body_url: { type: 'string', example: 'https://example.com/licence' },
          completion_date: { type: 'string', format: 'date', example: '2025-01-01' }
        }
      },

      CourseInput: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'Machine Learning Fundamentals' },
          provider: { type: 'string', example: 'Coursera' },
          course_url: { type: 'string', example: 'https://coursera.org' },
          completion_date: { type: 'string', format: 'date', example: '2025-03-01' }
        }
      },

      EmploymentHistoryInput: {
        type: 'object',
        properties: {
          company_name: { type: 'string', example: 'TechincGlobal' },
          job_title: { type: 'string', example: 'Web Developer' },
          start_date: { type: 'string', format: 'date', example: '2024-01-01' },
          end_date: {
            type: 'string',
            format: 'date',
            nullable: true,
            example: null
          }
        }
      },

      ProfileRequest: {
        type: 'object',
        properties: {
          bio: { type: 'string', example: 'Software engineering student' },
          linkedin_url: {
            type: 'string',
            example: 'https://linkedin.com/in/lakvindu'
          },
          profile_image_path: { type: 'string', example: '/images/profile.png' },
          current_role: { type: 'string', example: 'Student Developer' },
          current_company: { type: 'string', example: 'TechincGlobal' },
          industry_sector: { type: 'string', example: 'Software' },
          programme: { type: 'string', example: 'BSc Computer Science' },
          graduation_date: { type: 'string', format: 'date', example: '2026-06-30' },
          degrees: {
            type: 'array',
            items: { $ref: '#/components/schemas/DegreeInput' }
          },
          certifications: {
            type: 'array',
            items: { $ref: '#/components/schemas/CertificationInput' }
          },
          licences: {
            type: 'array',
            items: { $ref: '#/components/schemas/LicenceInput' }
          },
          courses: {
            type: 'array',
            items: { $ref: '#/components/schemas/CourseInput' }
          },
          employment_history: {
            type: 'array',
            items: { $ref: '#/components/schemas/EmploymentHistoryInput' }
          }
        }
      },

      BidRequest: {
        type: 'object',
        required: ['bid_amount'],
        properties: {
          bid_amount: { type: 'number', example: 1500 }
        }
      },

      FinalizeAuctionRequest: {
        type: 'object',
        properties: {
          auction_date: { type: 'string', format: 'date', example: '2026-04-04' }
        }
      },

      CreateApiKeyRequest: {
        type: 'object',
        required: ['name', 'client_type'],
        properties: {
          name: { type: 'string', example: 'AR mobile client' },
          client_type: { type: 'string', example: 'ar-client' }
        }
      },

      RegisterResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Registration successful. Please verify your email before logging in.'
          },
          data: {
            type: 'object',
            properties: {
              user: { $ref: '#/components/schemas/User' },
              verification_token: {
                type: 'string',
                example: '026d6e532076a18f778f1bd7bee6bae3f1bbd39abfcff3e790c477480618cf44'
              }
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
            properties: {
              user: { $ref: '#/components/schemas/User' }
            }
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
            properties: {
              profile: { $ref: '#/components/schemas/Profile' }
            }
          }
        }
      },

      BidResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Bid submitted successfully for tomorrow’s featured slot.'
          },
          data: {
            type: 'object',
            properties: {
              auction_date: { type: 'string', format: 'date', example: '2026-04-04' },
              featured_date: { type: 'string', format: 'date', example: '2026-04-05' },
              bid: { $ref: '#/components/schemas/Bid' }
            }
          }
        }
      },

      FeaturedAlumnusResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Featured alumnus retrieved successfully.'
          },
          data: {
            type: 'object',
            properties: {
              featured_date: { type: 'string', format: 'date', example: '2026-04-05' },
              featured_alumnus: {
                type: 'object',
                properties: {
                  user: { $ref: '#/components/schemas/User' },
                  profile: { $ref: '#/components/schemas/Profile' },
                  featured_record: { $ref: '#/components/schemas/FeaturedRecord' },
                  winning_bid: { $ref: '#/components/schemas/Bid' }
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
                      token: {
                        type: 'string',
                        example: '123456abcdef123456abcdef123456abcdef123456abcdef123456abcdef'
                      }
                    }
                  }
                ]
              }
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
                  type: 'object',
                  properties: {
                    id: { type: 'integer', example: 1 },
                    name: { type: 'string', example: 'AR mobile client' },
                    client_type: { type: 'string', example: 'ar-client' },
                    is_revoked: { type: 'boolean', example: false },
                    created_on: {
                      type: 'string',
                      format: 'date-time',
                      example: '2026-04-04T10:30:00.000Z'
                    },
                    revoked_on: {
                      type: 'string',
                      format: 'date-time',
                      nullable: true,
                      example: null
                    },
                    usage_count: { type: 'integer', example: 2 },
                    logs: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ApiLog' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new alumni user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          201: {
            description: 'Registration successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterResponse' }
              }
            }
          },
          400: {
            description: 'Validation failed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          409: {
            description: 'Email already registered',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/auth/verify-email/{token}': {
      get: {
        tags: ['Auth'],
        summary: 'Verify email address using verification token',
        parameters: [
          {
            in: 'path',
            name: 'token',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: { description: 'Email verified successfully' },
          400: {
            description: 'Invalid or expired token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/auth/resend-verification': {
      post: {
        tags: ['Auth'],
        summary: 'Resend verification token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: { type: 'string', example: 'test@eastminster.ac.uk' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Verification token regenerated' },
          404: {
            description: 'User not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in using email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' }
              }
            }
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          403: {
            description: 'Email not verified',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Log out the current session',
        responses: {
          200: {
            description: 'Logout successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SuccessMessage' }
              }
            }
          }
        }
      }
    },

    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current authenticated user from session',
        responses: {
          200: {
            description: 'Authenticated user retrieved'
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request a password reset token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ForgotPasswordRequest' }
            }
          }
        },
        responses: {
          200: { description: 'Reset token generated if account exists' }
        }
      }
    },

    '/api/auth/reset-password/{token}': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password using reset token',
        parameters: [
          {
            in: 'path',
            name: 'token',
            required: true,
            schema: { type: 'string' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ResetPasswordRequest' }
            }
          }
        },
        responses: {
          200: { description: 'Password reset successful' },
          400: {
            description: 'Invalid or expired token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/profile/me': {
      get: {
        tags: ['Profile'],
        summary: "Get the current user's profile",
        responses: {
          200: {
            description: 'Profile retrieved successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProfileResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'Profile not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      },
      put: {
        tags: ['Profile'],
        summary: "Update the current user's profile",
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProfileRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Profile updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProfileResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'Profile not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      },
      delete: {
        tags: ['Profile'],
        summary: "Delete the current user's profile",
        responses: {
          200: {
            description: 'Profile deleted successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SuccessMessage' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'Profile not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/profile': {
      post: {
        tags: ['Profile'],
        summary: 'Create a new alumni profile',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProfileRequest' }
            }
          }
        },
        responses: {
          201: {
            description: 'Profile created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProfileResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          409: {
            description: 'Profile already exists',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/bids': {
      post: {
        tags: ['Bids'],
        summary: "Place a bid in today's auction for tomorrow's featured slot",
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BidRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Bid submitted successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BidResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          403: {
            description: 'Monthly featured limit reached',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/bids/me': {
      get: {
        tags: ['Bids'],
        summary: "Get the current user's active bid for today's auction",
        responses: {
          200: { description: 'Current bid retrieved successfully' },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/bids/me/history': {
      get: {
        tags: ['Bids'],
        summary: "Get the current user's bidding history",
        responses: {
          200: { description: 'Bid history retrieved successfully' },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/bids/{id}': {
      put: {
        tags: ['Bids'],
        summary: 'Increase an existing bid',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BidRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Bid updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BidResponse' }
              }
            }
          },
          400: {
            description: 'Invalid update or lower amount',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'Bid not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/bids/finalize': {
      post: {
        tags: ['Bids'],
        summary: "Finalize today's auction and create tomorrow's featured record",
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FinalizeAuctionRequest' }
            }
          }
        },
        responses: {
          201: { description: 'Auction finalized successfully' },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'No active bids found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/public/featured-alumnus/today': {
      get: {
        tags: ['Public API'],
        summary: "Get today's featured alumnus",
        responses: {
          200: {
            description: 'Featured alumnus retrieved successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FeaturedAlumnusResponse' }
              }
            }
          },
          404: {
            description: 'No featured alumnus found for today',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/keys': {
      post: {
        tags: ['API Keys'],
        summary: 'Create a new API key for a client application',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateApiKeyRequest' }
            }
          }
        },
        responses: {
          201: {
            description: 'API key created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiKeyResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      },
      get: {
        tags: ['API Keys'],
        summary: "List the current user's API keys",
        responses: {
          200: { description: 'API keys retrieved successfully' },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/keys/usage': {
      get: {
        tags: ['API Keys'],
        summary: 'Get API key usage logs for the current user',
        responses: {
          200: {
            description: 'API usage retrieved successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiKeyUsageResponse' }
              }
            }
          },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/keys/{id}': {
      delete: {
        tags: ['API Keys'],
        summary: 'Revoke an API key',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        responses: {
          200: { description: 'API key revoked successfully' },
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          },
          404: {
            description: 'API key not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    },

    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Get overview statistics (total users, profiles, bids)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Overview stats returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/alumni': {
      get: {
        tags: ['Analytics'],
        summary: 'List alumni profiles with optional filters',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme', schema: { type: 'string' }, example: 'BSc Computer Science' },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' }, example: 2025 },
          { in: 'query', name: 'industry_sector', schema: { type: 'string' }, example: 'Software' }
        ],
        responses: {
          200: { description: 'Alumni list returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/skills-gap': {
      get: {
        tags: ['Analytics'],
        summary: 'Get most common certifications, courses and licences acquired by alumni',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme', schema: { type: 'string' }, example: 'BSc Computer Science' },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' }, example: 2025 }
        ],
        responses: {
          200: { description: 'Skills gap data returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/employment-by-sector': {
      get: {
        tags: ['Analytics'],
        summary: 'Get alumni count grouped by industry sector',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme', schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Sector breakdown returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/job-titles': {
      get: {
        tags: ['Analytics'],
        summary: 'Get most common job titles held by alumni',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme', schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } }
        ],
        responses: {
          200: { description: 'Job titles returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/top-employers': {
      get: {
        tags: ['Analytics'],
        summary: 'Get top employers by number of alumni employed',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'programme', schema: { type: 'string' } },
          { in: 'query', name: 'graduation_year', schema: { type: 'integer' } },
          { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } }
        ],
        responses: {
          200: { description: 'Top employers returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/analytics/programmes': {
      get: {
        tags: ['Analytics'],
        summary: 'Get distinct list of all programmes for filter dropdowns',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Programme list returned' },
          401: { description: 'Invalid or missing bearer token' }
        }
      }
    },

    '/api/client/featured-alumnus/today': {
      get: {
        tags: ['Client API'],
        summary: "Get today's featured alumnus using bearer-token client access",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Featured alumnus retrieved successfully for client',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FeaturedAlumnusResponse' }
              }
            }
          },
          401: {
            description: 'Bearer token missing, invalid, or revoked',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' }
              }
            }
          }
        }
      }
    }
  }
};

module.exports = swaggerDocument;