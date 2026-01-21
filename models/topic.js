import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class topic extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    topicid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    topicname: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'topic',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__topic__7C3F75595D67CFBE",
        unique: true,
        fields: [
          { name: "topicid" },
        ]
      },
    ]
  });
  }
}
