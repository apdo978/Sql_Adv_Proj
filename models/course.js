import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class course extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    courseid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
      field: 'courseid'
    },
    coursename: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    instructorid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'instructor',
        key: 'instructorid'
      }
    },
    topicid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'topic',
        key: 'topicid'
      }
    }
  }, {
    sequelize,
    tableName: 'course',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__course__2AAB4BC9279D1F4D",
        unique: true,
        fields: [
          { name: "courseid" },
        ]
      },
    ]
  });
  }
}
