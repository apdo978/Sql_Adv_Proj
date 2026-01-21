import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class examquestion extends Model {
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
    questionid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      references: {
        model: 'question',
        key: 'questionid'
      }
    }
  }, {
    sequelize,
    tableName: 'examquestion',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__examques__13400C7176790678",
        unique: true,
        fields: [
          { name: "examid" },
          { name: "questionid" },
        ]
      },
    ]
  });
  }
}
