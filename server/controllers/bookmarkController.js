import { bookmarkService } from '../services/bookmarkService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const getBookmarks = asyncHandler(async (req, res) => {
  const items = await bookmarkService.getUserBookmarks(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Bookmarks retrieved.',
    data: items,
  });
});

export const addBookmark = asyncHandler(async (req, res) => {
  const bookmark = await bookmarkService.addBookmark(req.user._id, req.params.startupId);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Startup bookmarked.',
    data: bookmark,
  });
});

export const removeBookmark = asyncHandler(async (req, res) => {
  await bookmarkService.removeBookmark(req.user._id, req.params.startupId);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Bookmark removed.',
    data: { startupId: req.params.startupId },
  });
});
