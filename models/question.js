import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class question extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    questionid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    questiontext: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    questiontype: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    correctanswer: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    degree: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    courseid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'course',
        key: 'courseid'
      }
    }
  }, {
    sequelize,
    tableName: 'question',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__question__62C2216AEBAC8BDD",
        unique: true,
        fields: [
          { name: "questionid" },
        ]
      },
    ]
  });
  }
}
