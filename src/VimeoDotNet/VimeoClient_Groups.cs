using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Xml.Linq;
using VimeoDotNet.Constants;
using VimeoDotNet.Exceptions;
using VimeoDotNet.Models;
using VimeoDotNet.Net;
using VimeoDotNet.Parameters;

namespace VimeoDotNet
{
    public partial class VimeoClient
    {
        /// <inheritdoc />
        public async Task<Group> CreateGroupAsync(string name, string description = null)
        {
            try
            {
                var request = _apiRequestFactory.AuthorizedRequest(
                    AccessToken,
                    HttpMethod.Post,
                    Endpoints.Groups,
                    null,
                    new ParameterDictionary()
                    {
                        { "name", name },
                        { "description", description },
                    }
                );

                var response = await request.ExecuteRequestAsync<Group>().ConfigureAwait(false);
                UpdateRateLimit(response);
                CheckStatusCodeError(response, "Error creating a group.");

                return response.Content;
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error creating a group.", ex);
            }
        }

        /// <inheritdoc />
        public async Task DeleteGroupAsync(long groupId)
        {
            try
            {
                var request = _apiRequestFactory.AuthorizedRequest(
                    AccessToken,
                    HttpMethod.Delete,
                    Endpoints.Group,
                    new Dictionary<string, string>
                    {
                        {"groupId", groupId.ToString()},
                    }
                );
                var response = await request.ExecuteRequestAsync().ConfigureAwait(false);
                UpdateRateLimit(response);
                CheckStatusCodeError(response, "Error deleting a group.");
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error deleting group.", ex);
            }
        }

        /// <inheritdoc />
        public async Task<Paginated<Group>> GetGroupsAsync(string direction = null, int? page = null, int? perPage = null,
            string sort = null, string[] fields = null)
        {
            try
            {
                var request = GenerateGetGroupsRequest(null, page, perPage, sort, direction, fields);

                return await ExecuteApiRequest<Paginated<Group>>(request).ConfigureAwait(false);
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error getting groups.", ex);
            }
        }

        /// <inheritdoc />
        public async Task<Group> GetGroupAsync(long groupId, string[] fields = null)
        {
            try
            {
                var request = GenerateGetGroupsRequest(groupId, fields: fields);

                return await ExecuteApiRequest<Group>(request).ConfigureAwait(false);
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error getting a group.", ex);
            }
        }

        /// <inheritdoc />
        public async Task<Video> AddToGroupAsync(long groupId, long clipId, string[] fields = null)
        {
            try
            {
                var request = _apiRequestFactory.AuthorizedRequest(
                    AccessToken,
                    HttpMethod.Delete,
                    Endpoints.Group,
                    new Dictionary<string, string>
                    {
                        {"groupId", groupId.ToString()},
                        {"clipId", clipId.ToString()},
                    }
                );

                if(fields != null)
                {
                    foreach(var field in fields)
                    {
                        request.Fields.Add(field);
                    }
                }

                var response = await request.ExecuteRequestAsync<Video>().ConfigureAwait(false);
                UpdateRateLimit(response);
                CheckStatusCodeError(response, "Error adding a video to a group.");

                return response.Content;
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error adding a video to a group.", ex);
            }
        }

        private IApiRequest GenerateGetGroupsRequest(long? groupId = null, int? page = null, int? perPage = null,
            string sort = null, string direction = null, string[] fields = null)
        {

            var request = _apiRequestFactory.GetApiRequest(AccessToken);
            request.Method = HttpMethod.Get;
            request.Path = Endpoints.Groups;

            if(groupId.HasValue)
            {
                request.UrlSegments.Add("groupId", groupId.ToString());
                request.Path = Endpoints.Group;
            }

            if(fields != null)
            {
                foreach(var field in fields)
                {
                    request.Fields.Add(field);
                }
            }

            if(page.HasValue)
            {
                request.Query.Add("page", page.ToString());
            }

            if(perPage.HasValue)
            {
                request.Query.Add("per_page", perPage.ToString());
            }

            if(!string.IsNullOrEmpty(sort))
            {
                request.Query.Add("sort", sort);
            }

            if(!string.IsNullOrEmpty(direction))
            {
                request.Query.Add("direction", direction);
            }

            return request;
        }
    }
}
