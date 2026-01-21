import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class studentquestionanswer extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    examid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'exam',
        key: 'examid'
      }
    },
    studentid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'student',
        key: 'studentid'
      }
    },
    questionid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'question',
        key: 'questionid'
      }
    },
    studentanswer: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    mark: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'studentquestionanswer',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__studentq__9ADF8160E6A6458D",
        unique: true,
        fields: [
          { name: "examid" },
          { name: "studentid" },
          { name: "questionid" },
        ]
      },
    ]
  });
  }
}
