/**
 * fetchModel - Hàm gọi API từ server (Problem 2)
 * Dùng fetch() để gửi HTTP request đến backend.
 * proxy trong package.json chuyển /api/* → http://localhost:8081
 */
function fetchModel(url, options = {}) {
  // Gửi kèm cookie session trong mọi request
  options.credentials = "include";

  return fetch(url, options).then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  });
}

export default fetchModel;
