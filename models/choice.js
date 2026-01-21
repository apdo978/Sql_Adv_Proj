import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class choice extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    choiceid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    choicelabel: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    choicetext: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    questionid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'question',
        key: 'questionid'
      }
    }
  }, {
    sequelize,
    tableName: 'choice',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__choice__16C8B75FAA6162E1",
        unique: true,
        fields: [
          { name: "choiceid" },
        ]
      },
    ]
  });
  }
}
