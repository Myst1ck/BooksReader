import axios from "axios";

/**
 * Extracts text from a PDF file by sending it to the server-side extraction API.
 *
 * @returns The extracted text on success, or an error message on failure.
 */
export async function extractPdfText(
  file: File,
): Promise<{ text: string } | { error: string }> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post<{ text: string }>(
      "/api/pdf-extract",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );

    return { text: response.data.text };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Failed to extract text from PDF." };
  }
}
