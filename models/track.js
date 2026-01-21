import _sequelize from 'sequelize';
const { Model, Sequelize } = _sequelize;

export default class track extends Model {
  static init(sequelize, DataTypes) {
  return super.init({
    trackid: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    trackname: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    deptid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'department',
        key: 'departmentid'
      }
    }
  }, {
    sequelize,
    tableName: 'track',
    schema: 'dbo',
    timestamps: false,
    indexes: [
      {
        name: "PK__track__55B2FD2AFC2FC19F",
        unique: true,
        fields: [
          { name: "trackid" },
        ]
      },
    ]
  });
  }
}
