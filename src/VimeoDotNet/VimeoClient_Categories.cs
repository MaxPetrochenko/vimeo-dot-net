using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using VimeoDotNet.Constants;
using VimeoDotNet.Exceptions;
using VimeoDotNet.Models;
using VimeoDotNet.Net;

namespace VimeoDotNet
{
    public partial class VimeoClient
    {
        /// <inheritdoc />
        public async Task<Video> SuggestCategoriesAsync(long clipId, string[] categoryNames, string[] fields = null)
        {
            var request = GenerateSuggestCategoriesRequest(clipId, categoryNames, fields: fields);
            var response = await request.ExecuteRequestAsync<Video>().ConfigureAwait(false);
            UpdateRateLimit(response);
            CheckStatusCodeError(response, "Error assigning a category to a clip.", response.StatusCode);
            if(response.StatusCode == HttpStatusCode.NotFound)
            {
                return null;
            }

            return response.Content;
        }

        private IApiRequest GenerateSuggestCategoriesRequest(long clipId, string[] categoryNames, string[] fields = null)
        {
            ThrowIfUnauthorized();
            var arr = categoryNames.Select(x => new { category = x });
            var json = JsonConvert.SerializeObject(arr);
            var request = _apiRequestFactory.AuthorizedRequest(
                AccessToken,
                HttpMethod.Put,
                Endpoints.VideoCategory
            );

            request.UrlSegments.Add("clipId", clipId.ToString());

            request.Body = new StringContent(json, Encoding.UTF8, "application/json");

            if(fields != null)
            {
                foreach(var field in fields)
                {
                    request.Fields.Add(field);
                }
            }

            return request;
        }

        /// <inheritdoc />
        public async Task<Paginated<Category>> GetCategoriesAsync(string direction = null, int? page = null, int? perPage = null, 
            string sort = null, string[] fields = null)
        {
            try
            {
                var request = GenerateGetCategoriesRequest(direction: direction, page: page, perPage: perPage, sort: sort, fields: fields);
                var response = await request.ExecuteRequestAsync<Paginated<Category>>().ConfigureAwait(false);
                UpdateRateLimit(response);
                CheckStatusCodeError(response, "Error retrieving categories.", response.StatusCode);
                if(response.StatusCode == HttpStatusCode.NotFound)
                {
                    return new Paginated<Category>
                    {
                        Data = new List<Category>(),
                        Page = 0,
                        Total = 0
                    };
                }

                return response.Content;
            }
            catch(Exception ex)
            {
                if(ex is VimeoApiException)
                {
                    throw;
                }

                throw new VimeoApiException("Error retrieving categories.", ex);
            }
        }

        private IApiRequest GenerateGetCategoriesRequest(string direction = null, int? page = null, int? perPage = null, 
            string sort = null, string[] fields = null)
        {
            ThrowIfUnauthorized();
            var request = _apiRequestFactory.AuthorizedRequest(
                AccessToken,
                HttpMethod.Get,
                Endpoints.Categories);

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
