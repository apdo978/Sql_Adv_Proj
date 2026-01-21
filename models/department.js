import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class department extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    departmentid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    departmentname: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'department',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__departme__F9B9304537B1984B",
        unique: true,
        fields: [
          { name: "departmentid" },
        ]
      },
    ]
  });
  }
}
