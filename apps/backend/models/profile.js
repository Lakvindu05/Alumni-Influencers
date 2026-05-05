const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Profile = sequelize.define(
  'Profile',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true
    },
    bio: {
      type: DataTypes.TEXT
    },
    linkedin_url: {
      type: DataTypes.STRING(255)
    },
    profile_image_path: {
      type: DataTypes.STRING(255)
    },
    current_role: {
      type: DataTypes.STRING(150)
    },
    current_company: {
      type: DataTypes.STRING(150)
    },
    industry_sector: {
      type: DataTypes.STRING(150)
    },
    programme: {
      type: DataTypes.STRING(150)
    },
    graduation_date: {
      type: DataTypes.DATEONLY
    },
    created_on: {
      type: DataTypes.DATE
    },
    modified_on: {
      type: DataTypes.DATE
    }
  },
  {
    tableName: 'alumni_profiles',
    timestamps: false
  }
);

const Degree = sequelize.define(
  'Degree',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    institution_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    official_degree_url: {
      type: DataTypes.STRING(255)
    },
    completion_date: {
      type: DataTypes.DATEONLY
    }
  },
  {
    tableName: 'degrees',
    timestamps: false
  }
);

const Certification = sequelize.define(
  'Certification',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    provider: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    course_url: {
      type: DataTypes.STRING(255)
    },
    completion_date: {
      type: DataTypes.DATEONLY
    }
  },
  {
    tableName: 'certifications',
    timestamps: false
  }
);

const Licence = sequelize.define(
  'Licence',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    provider: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    body_url: {
      type: DataTypes.STRING(255)
    },
    completion_date: {
      type: DataTypes.DATEONLY
    }
  },
  {
    tableName: 'licences',
    timestamps: false
  }
);

const Course = sequelize.define(
  'Course',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    provider: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    course_url: {
      type: DataTypes.STRING(255)
    },
    completion_date: {
      type: DataTypes.DATEONLY
    }
  },
  {
    tableName: 'courses',
    timestamps: false
  }
);

const EmploymentHistory = sequelize.define(
  'EmploymentHistory',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    company_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    job_title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    industry_sector: {
      type: DataTypes.STRING(150)
    },
    start_date: {
      type: DataTypes.DATEONLY
    },
    end_date: {
      type: DataTypes.DATEONLY
    },
    is_current: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    tableName: 'employment_history',
    timestamps: false
  }
);

module.exports = {
  Profile,
  Degree,
  Certification,
  Licence,
  Course,
  EmploymentHistory
};