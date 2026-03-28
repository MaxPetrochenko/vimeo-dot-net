using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;
using Shouldly;
using VimeoDotNet.Models;
using VimeoDotNet.Net;
using VimeoDotNet.Parameters;

namespace VimeoDotNet.Tests
{
    public static class TestHelper
    {
        public const string TestFilePath = @"VimeoDotNet.Tests.Resources.test.mp4";

        public static Stream GetFileFromEmbeddedResources(string relativePath)
        {
            var assembly = typeof(TestHelper).GetTypeInfo().Assembly;
            return assembly.GetManifestResourceStream(relativePath);
        }

        /// <summary>
        /// Execute method with test video
        /// </summary>
        /// <param name="client">Vimeo client</param>
        /// <param name="action">Test action with Clip Id</param>
        /// <returns>The result task</returns>
        public static async Task WithTempVideo(this IVimeoClient client,  Func<long, Task> action)
        {
            long? tempVideoId = null;
            try
            {
                using (var file = new BinaryContent(GetFileFromEmbeddedResources(TestFilePath), "video/mp4"))
                {
                    var length = file.Data.Length;
                    var completedRequest = await client.UploadEntireFileAsync(file);
                    completedRequest.ShouldNotBeNull();
                    completedRequest.IsVerifiedComplete.ShouldBeTrue();
                    completedRequest.BytesWritten.ShouldBe(length);
                    completedRequest.ClipUri.ShouldNotBeNull();
                    completedRequest.ClipId.HasValue.ShouldBeTrue();
                    completedRequest.ClipId.ShouldNotBeNull();
                    tempVideoId = completedRequest.ClipId;
                }

                await action(tempVideoId.Value);
            }
            finally
            {
                if (tempVideoId != null)
                {
                    await client.DeleteVideoAsync(tempVideoId.Value);
                }
            }
        }
        
        /// <summary>
        /// Execute action with test album
        /// </summary>
        /// <param name="client">Vimeo client</param>
        /// <param name="action">Test action with clip Id</param>
        /// <returns>The result task</returns>
        public static async Task WithTestAlbum(this IVimeoClient client, Func<long, Task> action)
        {
            long? tempAlbumId = null;
            try
            {
                var album = await client.CreateAlbumAsync(UserId.Me, new EditAlbumParameters
                {
                    Name = "TestAlbum"
                });
                tempAlbumId = album.GetAlbumId();

                await action(tempAlbumId.Value);
            }
            finally
            {
                if (tempAlbumId != null)
                {
                    await client.DeleteAlbumAsync(UserId.Me, tempAlbumId.Value);
                }
            }
        }

        /// <summary>
        /// Execute action with test channel
        /// </summary>
        /// <param name="client">Vimeo client</param>
        /// <param name="action">Test action with clip Id</param>
        /// <returns>The result task</returns>
        public static async Task WithTestChannel(this IVimeoClient client, Func<long, Task> action)
        {
            long? tempChannelId = null;
            try
            {
                var channel = await client.CreateChannelAsync(new EditChannelParameters()
                {
                    Name = "TestChannel",
                    Privacy = ChannelPrivacyOption.Anybody,
                });
                tempChannelId = channel.GetChannelId();

                await action(tempChannelId.Value);
            }
            finally
            {
                if(tempChannelId != null)
                {
                    await client.DeleteChannelAsync(tempChannelId.Value);
                }
            }
        }

        /// <summary>
        /// Execute action with test category
        /// </summary>
        /// <param name="client">Vimeo client</param>
        /// <param name="action">Test action with category</param>
        /// <returns>The result task</returns>
        public static async Task WithTestCategory(this IVimeoClient client, Func<string, Task> action)
        {
            var categories = await client.GetCategoriesAsync();
            var category = categories.Data.FirstOrDefault();
            var categoryName = category?.Name.Replace(" ", "").ToLowerInvariant();

            await action(categoryName);
        }

        //public static async Task WithTestGroup(this IVimeoClient client, Func<long, Task> action)
        //{
        //    var groups = await client.GetVideosByGroupAsync()
        //}
    }
}