const jsPDF = jest.fn().mockImplementation(() => ({
  addImage: jest.fn(),
  addPage: jest.fn(),
  save: jest.fn(),
  internal: { pageSize: { getWidth: () => 750, getHeight: () => 390 } },
}));

export default jsPDF;
module.exports = jsPDF;
module.exports.default = jsPDF;
