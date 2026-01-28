
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // result is a data URL: "data:mime/type;base64,..."
      // we only want the base64 part
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};
