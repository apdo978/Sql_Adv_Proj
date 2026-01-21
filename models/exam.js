import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class exam extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    examid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    courseid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'course',
        key: 'courseid'
      }
    },
    studentid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'student',
        key: 'studentid'
      }
    },
    grade: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    examdate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'exam',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__exam__A56C2E67F43E2C2D",
        unique: true,
        fields: [
          { name: "examid" },
        ]
      },
    ]
  });
  }
}
